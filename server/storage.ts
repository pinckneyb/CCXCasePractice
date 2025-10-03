import { type User, type InsertUser, type Case, type InsertCase, type Encounter, type InsertEncounter, type Evaluation, type InsertEvaluation, type UserProgress, type InsertUserProgress } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Case operations
  getCases(filters?: { category?: string; yearLevel?: string; clerkship?: string }): Promise<Case[]>;
  getCase(id: string): Promise<Case | undefined>;
  createCase(case_: InsertCase): Promise<Case>;
  
  // Encounter operations
  createEncounter(encounter: InsertEncounter): Promise<Encounter>;
  getEncounter(id: string): Promise<Encounter | undefined>;
  updateEncounter(id: string, updates: Partial<Encounter>): Promise<Encounter | undefined>;
  getUserEncounters(userId: string): Promise<Encounter[]>;
  
  // Evaluation operations
  createEvaluation(evaluation: InsertEvaluation): Promise<Evaluation>;
  getEvaluationByEncounterId(encounterId: string): Promise<Evaluation | undefined>;
  
  // User progress operations
  getUserProgress(userId: string): Promise<UserProgress | undefined>;
  updateUserProgress(userId: string, progress: InsertUserProgress): Promise<UserProgress>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cases: Map<string, Case>;
  private encounters: Map<string, Encounter>;
  private evaluations: Map<string, Evaluation>;
  private userProgress: Map<string, UserProgress>;

  constructor() {
    this.users = new Map();
    this.cases = new Map();
    this.encounters = new Map();
    this.evaluations = new Map();
    this.userProgress = new Map();
    this.seedData();
  }

  private seedData() {
    // Create sample cases
    const chestPainCase: Case = {
      id: "cp-001",
      title: "Chest Pain - NSTE-ACS",
      chiefComplaint: "Chest Pain",
      category: "chest_pain",
      yearLevel: "Y3",
      clerkship: "internal_medicine",
      difficulty: "high",
      encounterDuration: 20,
      documentationDuration: 45,
      patientData: {
        name: "Robert Johnson",
        age: 65,
        gender: "Male",
        demographics: "65 y/o Male",
        riskFactors: ["diabetes", "hypertension", "hyperlipidemia", "smoking"],
        presentation: "Pressure-like chest pain radiating to left arm, started 2 hours ago while mowing lawn"
      },
      examFindings: {
        vitals: { bp: "142/88", hr: "98", rr: "22", temp: "37.2", spo2: "96%", pain: "7/10" },
        cardiac: "Regular rate and rhythm, no murmurs, gallops, or rubs",
        pulmonary: "Clear to auscultation bilaterally",
        extremities: "No peripheral edema"
      },
      labResults: {
        ecg: "ST depressions in leads V4-V6",
        troponin: "0.15 ng/mL (elevated)",
        cbc: "WBC 7.2, Hgb 13.5, Plt 280",
        bmp: "Normal except glucose 180"
      },
      correctDiagnosis: "NSTE-ACS",
      differentialDiagnoses: ["NSTE-ACS", "unstable_angina", "pulmonary_embolism", "aortic_dissection"],
      criticalActions: [
        "Obtain focused cardiovascular history",
        "Assess cardiac risk factors", 
        "Order ECG within 10 minutes",
        "Order cardiac biomarkers",
        "Assess for contraindications to antiplatelet therapy",
        "Initiate appropriate treatment"
      ],
      evaluationCriteria: {
        historyTaking: { weight: 0.12, keyPoints: ["chest_pain_quality", "radiation", "timing", "associated_symptoms"] },
        physicalExam: { weight: 0.10, keyPoints: ["cardiac_exam", "pulmonary_exam", "vital_signs"] },
        differentialDx: { weight: 0.12, keyPoints: ["appropriate_ddx", "prioritization"] },
        diagnosticJustification: { weight: 0.16, keyPoints: ["discriminatory_features", "key_negatives"] },
        testingStrategy: { weight: 0.10, keyPoints: ["appropriate_orders", "avoid_unnecessary"] },
        management: { weight: 0.12, keyPoints: ["aspirin", "anticoagulation", "safety"] },
        communication: { weight: 0.08, keyPoints: ["empathy", "clarity", "patient_education"] },
        timeManagement: { weight: 0.06, keyPoints: ["efficient_history", "timely_decisions"] },
        professionalism: { weight: 0.06, keyPoints: ["respect", "ethics"] },
        documentation: { weight: 0.08, keyPoints: ["completeness", "organization", "accuracy"] }
      },
      createdAt: new Date()
    };

    const abdominalPainCase: Case = {
      id: "ap-001", 
      title: "Abdominal Pain - Appendicitis",
      chiefComplaint: "RLQ Pain",
      category: "abdominal_pain",
      yearLevel: "Y2",
      clerkship: "surgery",
      difficulty: "medium",
      encounterDuration: 15,
      documentationDuration: 10,
      patientData: {
        name: "Sarah Thompson",
        age: 28,
        gender: "Female",
        demographics: "28 y/o Female",
        presentation: "Progressive RLQ pain with nausea, vomiting, and fever"
      },
      examFindings: {
        vitals: { bp: "110/70", hr: "105", rr: "18", temp: "38.5", pain: "8/10" },
        abdominal: "RLQ tenderness, positive McBurney's point, guarding",
        general: "Appears uncomfortable, lying still"
      },
      labResults: {
        cbc: "WBC 14.5 with left shift",
        urinalysis: "Normal",
        pregnancy: "Negative"
      },
      correctDiagnosis: "Acute appendicitis",
      differentialDiagnoses: ["appendicitis", "ovarian_cyst", "ectopic_pregnancy", "pyelonephritis"],
      criticalActions: ["Pain assessment", "Surgical consultation", "NPO status", "IV access"],
      evaluationCriteria: {
        historyTaking: { weight: 0.12, keyPoints: ["pain_progression", "associated_symptoms"] },
        physicalExam: { weight: 0.15, keyPoints: ["abdominal_exam", "special_tests"] },
        differentialDx: { weight: 0.12, keyPoints: ["age_appropriate_ddx"] },
        diagnosticJustification: { weight: 0.16, keyPoints: ["clinical_scoring"] },
        testingStrategy: { weight: 0.10, keyPoints: ["appropriate_labs"] },
        management: { weight: 0.15, keyPoints: ["urgent_referral", "supportive_care"] },
        communication: { weight: 0.08, keyPoints: ["urgency_explanation"] },
        timeManagement: { weight: 0.06, keyPoints: ["rapid_assessment"] },
        professionalism: { weight: 0.06, keyPoints: ["appropriate_urgency"] },
        documentation: { weight: 0.08, keyPoints: ["surgical_note_format"] }
      },
      createdAt: new Date()
    };

    this.cases.set(chestPainCase.id, chestPainCase);
    this.cases.set(abdominalPainCase.id, abdominalPainCase);

    // Create sample user
    const sampleUser: User = {
      id: "user-001",
      username: "sarah.mitchell",
      password: "hashed_password",
      firstName: "Sarah",
      lastName: "Mitchell", 
      yearLevel: "Y3",
      email: "sarah.mitchell@siumed.edu",
      createdAt: new Date()
    };
    this.users.set(sampleUser.id, sampleUser);

    // Create sample user progress
    const progress: UserProgress = {
      id: "progress-001",
      userId: sampleUser.id,
      totalCasesAttempted: 24,
      totalCasesCompleted: 21,
      averageScore: 78,
      totalPracticeHours: 1092, // 18.2 hours in minutes
      domainAverages: {
        historyTaking: 85,
        physicalExam: 78,
        differentialDx: 72,
        diagnosticJustification: 68,
        testingStrategy: 82,
        management: 88,
        communication: 80,
        timeManagement: 75,
        professionalism: 92,
        documentation: 79
      },
      strengths: ["management", "professionalism", "historyTaking"],
      improvements: ["diagnosticJustification", "differentialDx"],
      lastActivity: new Date(),
      updatedAt: new Date()
    };
    this.userProgress.set(sampleUser.id, progress);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async getCases(filters?: { category?: string; yearLevel?: string; clerkship?: string }): Promise<Case[]> {
    let cases = Array.from(this.cases.values());
    
    if (filters?.category) {
      cases = cases.filter(c => c.category === filters.category);
    }
    if (filters?.yearLevel) {
      cases = cases.filter(c => c.yearLevel === filters.yearLevel);
    }
    if (filters?.clerkship) {
      cases = cases.filter(c => c.clerkship === filters.clerkship);
    }
    
    return cases;
  }

  async getCase(id: string): Promise<Case | undefined> {
    return this.cases.get(id);
  }

  async createCase(insertCase: InsertCase): Promise<Case> {
    const id = randomUUID();
    const case_: Case = { ...insertCase, id, createdAt: new Date() };
    this.cases.set(id, case_);
    return case_;
  }

  async createEncounter(insertEncounter: InsertEncounter): Promise<Encounter> {
    const id = randomUUID();
    const encounter: Encounter = { 
      ...insertEncounter, 
      id, 
      startTime: new Date(),
      createdAt: new Date() 
    };
    this.encounters.set(id, encounter);
    return encounter;
  }

  async getEncounter(id: string): Promise<Encounter | undefined> {
    return this.encounters.get(id);
  }

  async updateEncounter(id: string, updates: Partial<Encounter>): Promise<Encounter | undefined> {
    const encounter = this.encounters.get(id);
    if (!encounter) return undefined;
    
    const updated = { ...encounter, ...updates };
    this.encounters.set(id, updated);
    return updated;
  }

  async getUserEncounters(userId: string): Promise<Encounter[]> {
    return Array.from(this.encounters.values()).filter(e => e.userId === userId);
  }

  async createEvaluation(insertEvaluation: InsertEvaluation): Promise<Evaluation> {
    const id = randomUUID();
    const evaluation: Evaluation = { ...insertEvaluation, id, createdAt: new Date() };
    this.evaluations.set(id, evaluation);
    return evaluation;
  }

  async getEvaluationByEncounterId(encounterId: string): Promise<Evaluation | undefined> {
    return Array.from(this.evaluations.values()).find(e => e.encounterId === encounterId);
  }

  async getUserProgress(userId: string): Promise<UserProgress | undefined> {
    return this.userProgress.get(userId);
  }

  async updateUserProgress(userId: string, insertProgress: InsertUserProgress): Promise<UserProgress> {
    const existing = this.userProgress.get(userId);
    const id = existing?.id || randomUUID();
    const progress: UserProgress = {
      ...insertProgress,
      id,
      userId,
      lastActivity: new Date(),
      updatedAt: new Date()
    };
    this.userProgress.set(userId, progress);
    return progress;
  }
}

export const storage = new MemStorage();
