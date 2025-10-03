export interface CaseData {
  id: string;
  title: string;
  chiefComplaint: string;
  category: string;
  yearLevel: string;
  clerkship?: string;
  difficulty: 'low' | 'medium' | 'high';
  encounterDuration: number;
  documentationDuration: number;
  patientData: {
    name: string;
    age: number;
    gender: string;
    demographics: string;
    riskFactors?: string[];
    presentation: string;
  };
  examFindings: Record<string, any>;
  labResults?: Record<string, any>;
  correctDiagnosis: string;
  differentialDiagnoses: string[];
  criticalActions: string[];
  evaluationCriteria: Record<string, any>;
}

export interface VitalSigns {
  bp: string;
  hr: string;
  rr: string;
  temp: string;
  spo2?: string;
  pain?: string;
}

export interface PhysicalExam {
  system: string;
  findings: string;
  completed: boolean;
  timestamp: Date;
}

export interface DiagnosticOrder {
  type: 'lab' | 'imaging' | 'ecg' | 'other';
  name: string;
  result?: string;
  completed: boolean;
  timestamp: Date;
}
