import { db } from "./db";
import { users, cases, userProgress } from "@shared/schema";
import type { User, Case, UserProgress } from "@shared/schema";
import { eq } from "drizzle-orm";

async function insertCaseIfNotExists(caseData: any) {
  const existing = await db.query.cases.findFirst({
    where: eq(cases.id, caseData.id)
  });
  
  if (existing) {
    console.log(`Case already exists: ${caseData.title}`);
    return [existing];
  }
  
  return await db.insert(cases).values(caseData).returning();
}

async function seed() {
  console.log("Seeding database...");

  // Check if user already exists
  const existingUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.username, "sarah.mitchell")
  });

  let sampleUser;
  if (existingUser) {
    console.log("User already exists:", existingUser.username);
    sampleUser = existingUser;
  } else {
    // Create sample user
    [sampleUser] = await db.insert(users).values({
      id: "user-001",
      username: "sarah.mitchell",
      password: "hashed_password",
      firstName: "Sarah",
      lastName: "Mitchell",
      yearLevel: "Y3",
      email: "sarah.mitchell@siumed.edu"
    }).returning();
    console.log("Created sample user:", sampleUser.username);
  }

  // Create sample cases
  const chestPainCase = await insertCaseIfNotExists({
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
  });

  const abdominalPainCase = await insertCaseIfNotExists({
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
  });

  const shortnessOfBreathCase = await insertCaseIfNotExists({
    id: "sob-001",
    title: "Shortness of Breath - CHF Exacerbation",
    chiefComplaint: "Shortness of Breath",
    category: "respiratory",
    yearLevel: "Y3",
    clerkship: "internal_medicine",
    difficulty: "high",
    encounterDuration: 20,
    documentationDuration: 30,
    patientData: {
      name: "Margaret Davis",
      age: 72,
      gender: "Female",
      demographics: "72 y/o Female",
      riskFactors: ["CHF history", "hypertension", "atrial fibrillation"],
      presentation: "Progressive dyspnea over 3 days, orthopnea, PND, bilateral leg swelling"
    },
    examFindings: {
      vitals: { bp: "160/95", hr: "110 irregular", rr: "28", temp: "37.0", spo2: "88% on RA", pain: "0/10" },
      cardiac: "Irregular rhythm, S3 gallop, JVD to angle of jaw",
      pulmonary: "Bilateral crackles to mid-lung fields",
      extremities: "3+ pitting edema to knees bilaterally"
    },
    labResults: {
      bnp: "1850 pg/mL (markedly elevated)",
      cxr: "Cardiomegaly, pulmonary vascular congestion, bilateral pleural effusions",
      ecg: "Atrial fibrillation with RVR, rate 115",
      bmp: "Creatinine 1.8 (baseline 1.2)"
    },
    correctDiagnosis: "Acute decompensated heart failure",
    differentialDiagnoses: ["CHF_exacerbation", "pneumonia", "pulmonary_embolism", "COPD_exacerbation"],
    criticalActions: ["Oxygen supplementation", "Diuresis", "Rate control", "Fluid restriction", "Daily weights"],
    evaluationCriteria: {
      historyTaking: { weight: 0.12, keyPoints: ["volume_status", "medication_compliance", "dietary_indiscretion"] },
      physicalExam: { weight: 0.12, keyPoints: ["volume_exam", "cardiac_exam", "pulmonary_exam"] },
      differentialDx: { weight: 0.12, keyPoints: ["dyspnea_differential"] },
      diagnosticJustification: { weight: 0.16, keyPoints: ["framingham_criteria", "bnp_interpretation"] },
      testingStrategy: { weight: 0.10, keyPoints: ["appropriate_workup"] },
      management: { weight: 0.12, keyPoints: ["diuresis", "afterload_reduction", "monitoring"] },
      communication: { weight: 0.08, keyPoints: ["lifestyle_counseling"] },
      timeManagement: { weight: 0.06, keyPoints: ["efficient_assessment"] },
      professionalism: { weight: 0.06, keyPoints: ["empathy"] },
      documentation: { weight: 0.08, keyPoints: ["volume_status_documentation"] }
    }
  });

  const headacheCase = await insertCaseIfNotExists({
    id: "ha-001",
    title: "Headache - Migraine",
    chiefComplaint: "Severe Headache",
    category: "neurological",
    yearLevel: "Y2",
    clerkship: "family_medicine",
    difficulty: "medium",
    encounterDuration: 15,
    documentationDuration: 15,
    patientData: {
      name: "Jennifer Lee",
      age: 34,
      gender: "Female",
      demographics: "34 y/o Female",
      riskFactors: ["family history of migraine"],
      presentation: "Recurrent unilateral throbbing headache with nausea, photophobia, and visual aura"
    },
    examFindings: {
      vitals: { bp: "118/76", hr: "72", rr: "16", temp: "36.8", pain: "8/10" },
      neuro: "Alert and oriented, cranial nerves II-XII intact, no focal deficits",
      general: "Prefers dark quiet room, appears uncomfortable"
    },
    labResults: {
      imaging: "Not indicated - meets criteria for primary headache",
      labs: "Not indicated for typical migraine presentation"
    },
    correctDiagnosis: "Migraine with aura",
    differentialDiagnoses: ["migraine", "tension_headache", "cluster_headache", "secondary_headache"],
    criticalActions: ["Rule out red flags", "Assess POUND criteria", "Abortive therapy", "Prophylaxis discussion"],
    evaluationCriteria: {
      historyTaking: { weight: 0.15, keyPoints: ["headache_characteristics", "red_flags", "triggers"] },
      physicalExam: { weight: 0.10, keyPoints: ["neurological_exam", "fundoscopy"] },
      differentialDx: { weight: 0.12, keyPoints: ["primary_vs_secondary"] },
      diagnosticJustification: { weight: 0.16, keyPoints: ["POUND_criteria", "exclusion_of_red_flags"] },
      testingStrategy: { weight: 0.10, keyPoints: ["appropriate_restraint"] },
      management: { weight: 0.12, keyPoints: ["acute_treatment", "prophylaxis"] },
      communication: { weight: 0.08, keyPoints: ["trigger_avoidance", "when_to_seek_care"] },
      timeManagement: { weight: 0.06, keyPoints: ["focused_history"] },
      professionalism: { weight: 0.06, keyPoints: ["validation_of_pain"] },
      documentation: { weight: 0.08, keyPoints: ["headache_diary_recommendation"] }
    }
  });

  const pediatricAsthmaCase = await insertCaseIfNotExists({
    id: "ped-001",
    title: "Pediatric Asthma Exacerbation",
    chiefComplaint: "Wheezing",
    category: "respiratory",
    yearLevel: "Y3",
    clerkship: "pediatrics",
    difficulty: "medium",
    encounterDuration: 15,
    documentationDuration: 20,
    patientData: {
      name: "Tyler Martinez",
      age: 8,
      gender: "Male",
      demographics: "8 y/o Male",
      riskFactors: ["asthma history", "allergies", "recent URI"],
      presentation: "Increased cough, wheezing, chest tightness for 2 days, not responding to home albuterol"
    },
    examFindings: {
      vitals: { bp: "95/60", hr: "125", rr: "36", temp: "37.2", spo2: "91% on RA", pain: "0/10" },
      pulmonary: "Diffuse expiratory wheezes, mild retractions, prolonged expiratory phase",
      general: "Speaking in short phrases, appears anxious"
    },
    labResults: {
      peakFlow: "60% of predicted",
      cxr: "Hyperinflation, no infiltrates",
      abg: "Not indicated - moderate exacerbation"
    },
    correctDiagnosis: "Moderate asthma exacerbation",
    differentialDiagnoses: ["asthma_exacerbation", "bronchiolitis", "foreign_body", "pneumonia"],
    criticalActions: ["Oxygen therapy", "Nebulized albuterol", "Systemic corticosteroids", "Reassessment"],
    evaluationCriteria: {
      historyTaking: { weight: 0.12, keyPoints: ["trigger_identification", "medication_history", "severity_assessment"] },
      physicalExam: { weight: 0.12, keyPoints: ["respiratory_distress_signs", "lung_exam"] },
      differentialDx: { weight: 0.10, keyPoints: ["age_appropriate_differential"] },
      diagnosticJustification: { weight: 0.16, keyPoints: ["severity_classification", "clinical_scoring"] },
      testingStrategy: { weight: 0.10, keyPoints: ["peak_flow_monitoring"] },
      management: { weight: 0.14, keyPoints: ["bronchodilators", "steroids", "disposition"] },
      communication: { weight: 0.10, keyPoints: ["parent_education", "child_friendly_language"] },
      timeManagement: { weight: 0.06, keyPoints: ["timely_treatment"] },
      professionalism: { weight: 0.06, keyPoints: ["family_centered_care"] },
      documentation: { weight: 0.08, keyPoints: ["action_plan"] }
    }
  });

  const strokeCase = await insertCaseIfNotExists({
    id: "stroke-001",
    title: "Acute Ischemic Stroke",
    chiefComplaint: "Right-sided Weakness",
    category: "neurological",
    yearLevel: "Y4",
    clerkship: "neurology",
    difficulty: "high",
    encounterDuration: 20,
    documentationDuration: 30,
    patientData: {
      name: "William Brown",
      age: 68,
      gender: "Male",
      demographics: "68 y/o Male",
      riskFactors: ["atrial fibrillation", "hypertension", "diabetes"],
      presentation: "Sudden onset right-sided weakness and slurred speech 90 minutes ago, witnessed by wife"
    },
    examFindings: {
      vitals: { bp: "185/95", hr: "88 irregular", rr: "16", temp: "36.9", spo2: "98% on RA", pain: "0/10" },
      neuro: "Right facial droop, 2/5 strength right arm, 3/5 right leg, dysarthria, NIHSS 8",
      cardiac: "Irregularly irregular rhythm, no murmurs"
    },
    labResults: {
      ctHead: "No acute hemorrhage, early ischemic changes left MCA territory",
      glucose: "165",
      inr: "1.0",
      platelet: "245k"
    },
    correctDiagnosis: "Acute ischemic stroke - left MCA",
    differentialDiagnoses: ["ischemic_stroke", "hemorrhagic_stroke", "TIA", "seizure_with_Todd_paralysis"],
    criticalActions: ["Rapid NIHSS", "Stat CT head", "Assess tPA eligibility", "Time-critical decision making"],
    evaluationCriteria: {
      historyTaking: { weight: 0.10, keyPoints: ["time_of_onset", "witness_account", "contraindications"] },
      physicalExam: { weight: 0.12, keyPoints: ["NIHSS_scoring", "systematic_neuro_exam"] },
      differentialDx: { weight: 0.12, keyPoints: ["stroke_mimics"] },
      diagnosticJustification: { weight: 0.16, keyPoints: ["vascular_territory", "mechanism_determination"] },
      testingStrategy: { weight: 0.12, keyPoints: ["time_critical_imaging", "tPA_workup"] },
      management: { weight: 0.14, keyPoints: ["thrombolysis_decision", "bp_management", "stroke_unit"] },
      communication: { weight: 0.08, keyPoints: ["informed_consent", "family_update"] },
      timeManagement: { weight: 0.08, keyPoints: ["door_to_needle_time"] },
      professionalism: { weight: 0.06, keyPoints: ["team_coordination"] },
      documentation: { weight: 0.08, keyPoints: ["tPA_checklist"] }
    }
  });

  const obCase = await insertCaseIfNotExists({
    id: "ob-001",
    title: "Preeclampsia with Severe Features",
    chiefComplaint: "Severe Headache in Pregnancy",
    category: "obstetric",
    yearLevel: "Y3",
    clerkship: "obgyn",
    difficulty: "high",
    encounterDuration: 20,
    documentationDuration: 25,
    patientData: {
      name: "Amanda Rodriguez",
      age: 32,
      gender: "Female",
      demographics: "32 y/o G2P1 at 36 weeks",
      riskFactors: ["advanced maternal age", "gestational hypertension"],
      presentation: "Severe frontal headache, visual changes, RUQ pain for 6 hours"
    },
    examFindings: {
      vitals: { bp: "168/110", hr: "92", rr: "18", temp: "37.1", spo2: "98%", pain: "7/10" },
      neuro: "Alert, hyperreflexic with clonus",
      abdominal: "Gravid abdomen, RUQ tenderness, FHT 145",
      extremities: "3+ pitting edema"
    },
    labResults: {
      proteinuria: "3+ on dipstick, 24hr protein 5g",
      ast: "185", alt: "210", ldh: "450",
      platelet: "95k",
      creatinine: "1.4"
    },
    correctDiagnosis: "Preeclampsia with severe features",
    differentialDiagnoses: ["severe_preeclampsia", "eclampsia", "HELLP_syndrome", "acute_fatty_liver"],
    criticalActions: ["Severe range BP confirmation", "Magnesium sulfate", "Delivery planning", "Fetal monitoring"],
    evaluationCriteria: {
      historyTaking: { weight: 0.12, keyPoints: ["symptom_progression", "prenatal_history", "warning_signs"] },
      physicalExam: { weight: 0.12, keyPoints: ["bp_measurement", "reflexes", "fetal_assessment"] },
      differentialDx: { weight: 0.12, keyPoints: ["hypertensive_disorders_of_pregnancy"] },
      diagnosticJustification: { weight: 0.16, keyPoints: ["severe_features_criteria", "organ_dysfunction"] },
      testingStrategy: { weight: 0.10, keyPoints: ["preeclampsia_labs", "fetal_monitoring"] },
      management: { weight: 0.14, keyPoints: ["magnesium_seizure_prophylaxis", "bp_control", "delivery_decision"] },
      communication: { weight: 0.08, keyPoints: ["shared_decision_making", "maternal_fetal_risks"] },
      timeManagement: { weight: 0.06, keyPoints: ["urgent_stabilization"] },
      professionalism: { weight: 0.06, keyPoints: ["ob_consultation"] },
      documentation: { weight: 0.08, keyPoints: ["antepartum_record"] }
    }
  });

  const psychiatryCase = await insertCaseIfNotExists({
    id: "psych-001",
    title: "Major Depression with Suicidal Ideation",
    chiefComplaint: "Depressed Mood",
    category: "psychiatric",
    yearLevel: "Y4",
    clerkship: "psychiatry",
    difficulty: "high",
    encounterDuration: 20,
    documentationDuration: 30,
    patientData: {
      name: "Michael Chen",
      age: 45,
      gender: "Male",
      demographics: "45 y/o Male",
      riskFactors: ["prior depression", "recent job loss", "divorced", "social isolation"],
      presentation: "Persistent low mood, anhedonia, insomnia for 6 weeks, thoughts of death"
    },
    examFindings: {
      vitals: { bp: "125/80", hr: "75", rr: "16", temp: "36.7", pain: "0/10" },
      mental: "Depressed affect, psychomotor retardation, good eye contact, cooperative",
      safety: "Passive SI, no plan or intent, denies HI, no psychosis"
    },
    labResults: {
      tsh: "Normal - rule out medical causes",
      uds: "Negative",
      phq9: "21 (severe depression)"
    },
    correctDiagnosis: "Major depressive disorder, single episode, severe",
    differentialDiagnoses: ["major_depression", "persistent_depressive_disorder", "bipolar_depression", "adjustment_disorder"],
    criticalActions: ["Suicide risk assessment", "Safety planning", "Remove means", "Follow-up plan"],
    evaluationCriteria: {
      historyTaking: { weight: 0.14, keyPoints: ["depression_criteria", "suicide_assessment", "substance_use"] },
      physicalExam: { weight: 0.08, keyPoints: ["mental_status_exam", "medical_clearance"] },
      differentialDx: { weight: 0.12, keyPoints: ["mood_disorders", "rule_out_medical"] },
      diagnosticJustification: { weight: 0.16, keyPoints: ["DSM5_criteria", "severity_assessment"] },
      testingStrategy: { weight: 0.10, keyPoints: ["screening_tools", "medical_workup"] },
      management: { weight: 0.14, keyPoints: ["antidepressant_initiation", "therapy_referral", "safety_plan"] },
      communication: { weight: 0.10, keyPoints: ["therapeutic_alliance", "risk_benefit_discussion"] },
      timeManagement: { weight: 0.06, keyPoints: ["thorough_assessment"] },
      professionalism: { weight: 0.06, keyPoints: ["nonjudgmental_approach", "confidentiality"] },
      documentation: { weight: 0.08, keyPoints: ["suicide_risk_documentation"] }
    }
  });

  console.log("Created sample cases:", chestPainCase[0].title, abdominalPainCase[0].title, 
    shortnessOfBreathCase[0].title, headacheCase[0].title, pediatricAsthmaCase[0].title,
    strokeCase[0].title, obCase[0].title, psychiatryCase[0].title);

  // Create sample user progress (idempotent)
  const existingProgress = await db.query.userProgress.findFirst({
    where: eq(userProgress.userId, sampleUser.id)
  });

  if (!existingProgress) {
    await db.insert(userProgress).values({
      userId: sampleUser.id,
      totalCasesAttempted: 8,
      totalCasesCompleted: 6,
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
  } else {
    console.log("User progress already exists for:", sampleUser.username);
  }
  console.log("Seeding complete!");
}

seed().catch(console.error).finally(() => process.exit());
