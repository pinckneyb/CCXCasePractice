import { db } from "./db";
import { users, cases, userProgress } from "@shared/schema";
import type { User, Case, UserProgress } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Create sample user
  const [sampleUser] = await db.insert(users).values({
    id: "user-001",
    username: "sarah.mitchell",
    password: "hashed_password",
    firstName: "Sarah",
    lastName: "Mitchell",
    yearLevel: "Y3",
    email: "sarah.mitchell@siumed.edu"
  }).returning();

  console.log("Created sample user:", sampleUser.username);

  // Create sample cases
  const chestPainCase = await db.insert(cases).values({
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
    }
  }).returning();

  const abdominalPainCase = await db.insert(cases).values({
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
    }
  }).returning();

  console.log("Created sample cases:", chestPainCase[0].title, abdominalPainCase[0].title);

  // Create sample user progress
  await db.insert(userProgress).values({
    userId: sampleUser.id,
    totalCasesAttempted: 24,
    totalCasesCompleted: 21,
    averageScore: 78,
    totalPracticeHours: 1092,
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
    improvements: ["diagnosticJustification", "differentialDx"]
  });

  console.log("Created user progress for:", sampleUser.username);
  console.log("Seeding complete!");
}

seed().catch(console.error).finally(() => process.exit());
