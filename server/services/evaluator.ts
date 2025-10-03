import OpenAI from "openai";
import { type Case, type Encounter, type Evaluation } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

interface DomainScore {
  score: number; // 0-100
  feedback: string;
  strengths: string[];
  improvements: string[];
}

interface EvaluationResult {
  overallScore: number;
  domainScores: Record<string, DomainScore>;
  criticalActionsCompleted: string[];
  criticalActionsMissed: string[];
  feedback: {
    summary: string;
    recommendations: Array<{
      priority: 'high' | 'medium' | 'low';
      domain: string;
      description: string;
      actionItems: string[];
    }>;
  };
}

export class EvaluationService {
  async evaluateEncounter(encounter: Encounter, case_: Case): Promise<EvaluationResult> {
    try {
      const evaluation = await this.performAIEvaluation(encounter, case_);
      const criticalActions = this.evaluateCriticalActions(encounter, case_);
      
      // Use default evaluation if domainScores is missing
      if (!evaluation.domainScores || Object.keys(evaluation.domainScores).length === 0) {
        console.log('AI evaluation returned invalid domainScores, using default evaluation');
        const defaultEval = this.getDefaultEvaluation();
        return {
          overallScore: 75,
          domainScores: defaultEval.domainScores,
          criticalActionsCompleted: criticalActions.completed,
          criticalActionsMissed: criticalActions.missed,
          feedback: defaultEval.feedback
        };
      }
      
      const overallScore = this.calculateOverallScore(evaluation.domainScores, case_.evaluationCriteria);

      return {
        overallScore,
        domainScores: evaluation.domainScores,
        criticalActionsCompleted: criticalActions.completed,
        criticalActionsMissed: criticalActions.missed,
        feedback: evaluation.feedback
      };
    } catch (error) {
      console.error('Error evaluating encounter:', error);
      // Return default evaluation on error
      const defaultEval = this.getDefaultEvaluation();
      const criticalActions = this.evaluateCriticalActions(encounter, case_);
      
      return {
        overallScore: 75,
        domainScores: defaultEval.domainScores,
        criticalActionsCompleted: criticalActions.completed,
        criticalActionsMissed: criticalActions.missed,
        feedback: defaultEval.feedback
      };
    }
  }

  private async performAIEvaluation(encounter: Encounter, case_: Case): Promise<{
    domainScores: Record<string, DomainScore>;
    feedback: EvaluationResult['feedback'];
  }> {
    const evaluationPrompt = `You are an expert medical educator evaluating a student's clinical performance.

Case: ${case_.title}
Correct Diagnosis: ${case_.correctDiagnosis}
Patient Data: ${JSON.stringify(case_.patientData)}

Student Performance:
- Transcript: ${JSON.stringify(encounter.transcript)}
- Physical Exams: ${JSON.stringify(encounter.physicalExams)}
- Ordered Tests: ${JSON.stringify(encounter.orderedTests)}
- Patient Note: ${JSON.stringify(encounter.patientNote)}

Evaluation Criteria: ${JSON.stringify(case_.evaluationCriteria)}

Please evaluate the student's performance across all domains and provide detailed feedback.
Focus particularly on diagnostic justification - students must explain their reasoning using key discriminatory features.

Return a JSON object with:
{
  "domainScores": {
    "historyTaking": {"score": 0-100, "feedback": "detailed feedback", "strengths": [], "improvements": []},
    "physicalExam": {...},
    "differentialDx": {...},
    "diagnosticJustification": {...},
    "testingStrategy": {...},
    "management": {...},
    "communication": {...},
    "timeManagement": {...},
    "professionalism": {...},
    "documentation": {...}
  },
  "feedback": {
    "summary": "overall performance summary",
    "recommendations": [
      {
        "priority": "high|medium|low",
        "domain": "domain name",
        "description": "what needs improvement",
        "actionItems": ["specific actions to take"]
      }
    ]
  }
}`;

    try {
      // Set a timeout for the OpenAI API call (30 seconds)
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('OpenAI API timeout')), 30000);
      });

      const apiPromise = openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: "You are an expert clinical skills evaluator." },
          { role: "user", content: evaluationPrompt }
        ],
        max_completion_tokens: 4000,
        response_format: { type: "json_object" }
      });

      const response = await Promise.race([apiPromise, timeoutPromise]) as any;

      return JSON.parse(response.choices[0].message.content || "{}");
    } catch (error) {
      console.error("Error in AI evaluation:", error);
      return this.getDefaultEvaluation();
    }
  }

  private evaluateCriticalActions(encounter: Encounter, case_: Case): {
    completed: string[];
    missed: string[];
  } {
    const criticalActions = case_.criticalActions as string[];
    const completed: string[] = [];
    const missed: string[] = [];

    const transcript = encounter.transcript as any[] || [];
    const physicalExams = encounter.physicalExams as any[] || [];
    const orderedTests = encounter.orderedTests as any[] || [];

    for (const action of criticalActions) {
      let actionCompleted = false;

      // Check based on action type
      switch (action.toLowerCase()) {
        case 'obtain focused cardiovascular history':
          actionCompleted = transcript.some((msg: any) => 
            msg.role === 'student' && 
            (msg.content.includes('chest pain') || msg.content.includes('cardiac') || msg.content.includes('heart'))
          );
          break;
        case 'order ecg within 10 minutes':
        case 'order ecg':
          actionCompleted = orderedTests.some((test: any) => 
            test.type === 'ecg' || test.name?.toLowerCase().includes('ecg')
          );
          break;
        case 'order cardiac biomarkers':
          actionCompleted = orderedTests.some((test: any) => 
            test.type === 'lab' && (test.name?.includes('troponin') || test.name?.includes('cardiac'))
          );
          break;
        default:
          // Generic check for mention in transcript or actions
          actionCompleted = transcript.some((msg: any) => 
            msg.role === 'student' && msg.content.toLowerCase().includes(action.toLowerCase().split(' ')[0])
          );
      }

      if (actionCompleted) {
        completed.push(action);
      } else {
        missed.push(action);
      }
    }

    return { completed, missed };
  }

  private calculateOverallScore(domainScores: Record<string, DomainScore> | undefined, criteria: any): number {
    if (!domainScores || typeof domainScores !== 'object') {
      console.error('Invalid domainScores:', domainScores);
      return 75; // Default score
    }

    let weightedSum = 0;
    let totalWeight = 0;

    for (const [domain, domainData] of Object.entries(domainScores)) {
      const weight = criteria[domain]?.weight || 0;
      weightedSum += domainData.score * weight;
      totalWeight += weight;
    }

    return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
  }

  private getDefaultEvaluation(): {
    domainScores: Record<string, DomainScore>;
    feedback: EvaluationResult['feedback'];
  } {
    const defaultScore: DomainScore = {
      score: 75,
      feedback: "Evaluation service unavailable - default score provided",
      strengths: [],
      improvements: ["Unable to provide detailed feedback due to service issues"]
    };

    return {
      domainScores: {
        historyTaking: defaultScore,
        physicalExam: defaultScore,
        differentialDx: defaultScore,
        diagnosticJustification: defaultScore,
        testingStrategy: defaultScore,
        management: defaultScore,
        communication: defaultScore,
        timeManagement: defaultScore,
        professionalism: defaultScore,
        documentation: defaultScore
      },
      feedback: {
        summary: "Evaluation service temporarily unavailable",
        recommendations: [{
          priority: 'medium' as const,
          domain: 'system',
          description: 'Please retry evaluation later',
          actionItems: ['Contact technical support if issue persists']
        }]
      }
    };
  }
}

export const evaluationService = new EvaluationService();
