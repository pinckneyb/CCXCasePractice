export interface DomainScore {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface EvaluationData {
  id: string;
  encounterId: string;
  overallScore: number;
  domainScores: Record<string, DomainScore>;
  criticalActionsCompleted: string[];
  feedback: {
    summary: string;
    recommendations: Array<{
      priority: 'high' | 'medium' | 'low';
      domain: string;
      description: string;
      actionItems: string[];
    }>;
  };
  createdAt: Date;
}

export interface UserProgress {
  totalCasesAttempted: number;
  totalCasesCompleted: number;
  averageScore: number;
  totalPracticeHours: number;
  domainAverages: Record<string, number>;
  strengths: string[];
  improvements: string[];
}
