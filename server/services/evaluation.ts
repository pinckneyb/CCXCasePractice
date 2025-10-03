import { openAIService, type EvaluationRequest, type EvaluationResponse } from "./openai";

export class EvaluationService {
  async evaluateStudentPerformance(
    caseId: string,
    transcript: any[],
    physicalExamFindings: any,
    diagnosticOrders: any,
    patientNote: any,
    evaluationCriteria: any
  ): Promise<EvaluationResponse> {
    
    const request: EvaluationRequest = {
      caseId,
      transcript,
      physicalExamFindings,
      diagnosticOrders,
      patientNote,
      evaluationCriteria
    };

    // Get AI-powered evaluation
    const aiEvaluation = await openAIService.evaluateEncounter(request);
    
    // Apply additional rule-based checks
    const enhancedEvaluation = this.applyRuleBasedEvaluation(aiEvaluation, request);
    
    return enhancedEvaluation;
  }

  private applyRuleBasedEvaluation(
    aiEvaluation: EvaluationResponse,
    request: EvaluationRequest
  ): EvaluationResponse {
    // Add deterministic scoring rules
    const enhancedScores = aiEvaluation.domainScores.map(domain => {
      let adjustedScore = domain.score;
      
      // Time management penalties
      if (domain.domain === 'timeManagement') {
        // Check if critical actions were delayed
        adjustedScore = this.adjustForTimeManagement(adjustedScore, request);
      }
      
      // Testing strategy scoring
      if (domain.domain === 'testingStrategy') {
        adjustedScore = this.adjustForTestingStrategy(adjustedScore, request);
      }
      
      // Critical action penalties
      if (aiEvaluation.criticalActionsMissed.length > 0) {
        adjustedScore = Math.max(0, adjustedScore - (aiEvaluation.criticalActionsMissed.length * 5));
      }
      
      return {
        ...domain,
        score: Math.max(0, Math.min(100, adjustedScore))
      };
    });

    // Recalculate overall score
    const overallScore = enhancedScores.reduce((sum, domain) => {
      return sum + (domain.score * domain.weight / 100);
    }, 0);

    return {
      ...aiEvaluation,
      domainScores: enhancedScores,
      overallScore: Math.round(overallScore)
    };
  }

  private adjustForTimeManagement(score: number, request: EvaluationRequest): number {
    // Check transcript for timing issues
    const transcript = request.transcript || [];
    
    // Penalize if encounter took too long without productivity
    if (transcript.length > 30 && this.countUniqueQuestions(transcript) < 10) {
      return score - 10;
    }
    
    return score;
  }

  private adjustForTestingStrategy(score: number, request: EvaluationRequest): number {
    const orders = request.diagnosticOrders || {};
    
    // Count unnecessary tests (implementation depends on case criteria)
    const unnecessaryTests = this.countUnnecessaryTests(orders, request.evaluationCriteria);
    
    return Math.max(0, score - (unnecessaryTests * 5));
  }

  private countUniqueQuestions(transcript: any[]): number {
    const questions = transcript
      .filter(entry => entry.speaker === 'student' && entry.message.includes('?'))
      .map(entry => entry.message.toLowerCase())
      .filter((question, index, arr) => arr.indexOf(question) === index);
    
    return questions.length;
  }

  private countUnnecessaryTests(orders: any, criteria: any): number {
    // This would be implemented based on case-specific criteria
    // For now, return 0 as placeholder
    return 0;
  }

  generatePerformanceInsights(domainScores: any[], classAverages: any = {}): string[] {
    const insights: string[] = [];
    
    domainScores.forEach(domain => {
      const classAvg = classAverages[domain.domain] || 75;
      const difference = domain.score - classAvg;
      
      if (difference > 10) {
        insights.push(`Strong performance in ${domain.domain} (${difference}% above class average)`);
      } else if (difference < -10) {
        insights.push(`Focus needed on ${domain.domain} (${Math.abs(difference)}% below class average)`);
      }
    });
    
    return insights;
  }
}

export const evaluationService = new EvaluationService();
