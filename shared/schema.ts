import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  yearLevel: text("year_level").notNull(), // Y1, Y2, Y3
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cases = pgTable("cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  chiefComplaint: text("chief_complaint").notNull(),
  category: text("category").notNull(), // chest_pain, abdominal_pain, etc.
  yearLevel: text("year_level").notNull(),
  clerkship: text("clerkship"), // internal_medicine, pediatrics, etc.
  difficulty: text("difficulty").notNull(), // low, medium, high
  encounterDuration: integer("encounter_duration").notNull(), // minutes
  documentationDuration: integer("documentation_duration").notNull(), // minutes
  patientData: jsonb("patient_data").notNull(), // demographics, history, etc.
  examFindings: jsonb("exam_findings").notNull(), // physical exam results
  labResults: jsonb("lab_results"), // diagnostic test results
  correctDiagnosis: text("correct_diagnosis").notNull(),
  differentialDiagnoses: jsonb("differential_diagnoses").notNull(),
  criticalActions: jsonb("critical_actions").notNull(),
  evaluationCriteria: jsonb("evaluation_criteria").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const encounters = pgTable("encounters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  caseId: varchar("case_id").references(() => cases.id).notNull(),
  status: text("status").notNull(), // in_progress, documentation, completed
  startTime: timestamp("start_time").defaultNow(),
  encounterEndTime: timestamp("encounter_end_time"),
  documentationEndTime: timestamp("documentation_end_time"),
  transcript: jsonb("transcript"), // conversation history
  physicalExams: jsonb("physical_exams"), // performed exams
  orderedTests: jsonb("ordered_tests"), // diagnostic orders
  patientNote: jsonb("patient_note"), // HPI, ROS, PE, differential, plan
  createdAt: timestamp("created_at").defaultNow(),
});

export const evaluations = pgTable("evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  encounterId: varchar("encounter_id").references(() => encounters.id).notNull(),
  overallScore: integer("overall_score").notNull(), // 0-100
  domainScores: jsonb("domain_scores").notNull(), // scores by evaluation domain
  criticalActionsCompleted: jsonb("critical_actions_completed").notNull(),
  feedback: jsonb("feedback").notNull(), // detailed feedback and recommendations
  aiEvaluation: jsonb("ai_evaluation"), // raw AI evaluation data
  createdAt: timestamp("created_at").defaultNow(),
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  totalCasesAttempted: integer("total_cases_attempted").default(0),
  totalCasesCompleted: integer("total_cases_completed").default(0),
  averageScore: integer("average_score").default(0),
  totalPracticeHours: integer("total_practice_hours").default(0), // in minutes
  domainAverages: jsonb("domain_averages"), // average scores by domain
  strengths: jsonb("strengths"), // identified strong areas
  improvements: jsonb("improvements"), // areas needing improvement
  lastActivity: timestamp("last_activity").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertCaseSchema = createInsertSchema(cases).omit({
  id: true,
  createdAt: true,
});

export const insertEncounterSchema = createInsertSchema(encounters).omit({
  id: true,
  createdAt: true,
  startTime: true,
});

export const insertEvaluationSchema = createInsertSchema(evaluations).omit({
  id: true,
  createdAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  lastActivity: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Case = typeof cases.$inferSelect;
export type InsertCase = z.infer<typeof insertCaseSchema>;
export type Encounter = typeof encounters.$inferSelect;
export type InsertEncounter = z.infer<typeof insertEncounterSchema>;
export type Evaluation = typeof evaluations.$inferSelect;
export type InsertEvaluation = z.infer<typeof insertEvaluationSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
