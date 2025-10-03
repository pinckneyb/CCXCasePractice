import { type User, type InsertUser, type Case, type InsertCase, type Encounter, type InsertEncounter, type Evaluation, type InsertEvaluation, type UserProgress, type InsertUserProgress } from "@shared/schema";
import { users, cases, encounters, evaluations, userProgress } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Case operations
  getCases(filters?: { category?: string; yearLevel?: string; clerkship?: string }): Promise<Case[]>;
  getCase(id: string): Promise<Case | undefined>;
  createCase(case_: InsertCase): Promise<Case>;
  updateCase(id: string, case_: Partial<InsertCase>): Promise<Case | undefined>;
  deleteCase(id: string): Promise<void>;
  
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

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getCases(filters?: { category?: string; yearLevel?: string; clerkship?: string }): Promise<Case[]> {
    const conditions = [];
    if (filters?.category) {
      conditions.push(eq(cases.category, filters.category));
    }
    if (filters?.yearLevel) {
      conditions.push(eq(cases.yearLevel, filters.yearLevel));
    }
    if (filters?.clerkship && filters.clerkship !== 'all') {
      conditions.push(eq(cases.clerkship, filters.clerkship));
    }
    
    if (conditions.length === 0) {
      return await db.select().from(cases);
    }
    
    return await db.select().from(cases).where(and(...conditions));
  }

  async getCase(id: string): Promise<Case | undefined> {
    const [case_] = await db.select().from(cases).where(eq(cases.id, id));
    return case_ || undefined;
  }

  async createCase(insertCase: InsertCase): Promise<Case> {
    const [case_] = await db.insert(cases).values(insertCase).returning();
    return case_;
  }

  async updateCase(id: string, caseData: Partial<InsertCase>): Promise<Case | undefined> {
    const [updatedCase] = await db
      .update(cases)
      .set(caseData)
      .where(eq(cases.id, id))
      .returning();
    return updatedCase || undefined;
  }

  async deleteCase(id: string): Promise<void> {
    await db.delete(cases).where(eq(cases.id, id));
  }

  async createEncounter(insertEncounter: InsertEncounter): Promise<Encounter> {
    const [encounter] = await db.insert(encounters).values(insertEncounter).returning();
    return encounter;
  }

  async getEncounter(id: string): Promise<Encounter | undefined> {
    const [encounter] = await db.select().from(encounters).where(eq(encounters.id, id));
    return encounter || undefined;
  }

  async updateEncounter(id: string, updates: Partial<Encounter>): Promise<Encounter | undefined> {
    const [updated] = await db
      .update(encounters)
      .set(updates)
      .where(eq(encounters.id, id))
      .returning();
    return updated || undefined;
  }

  async getUserEncounters(userId: string): Promise<Encounter[]> {
    return await db.select().from(encounters).where(eq(encounters.userId, userId));
  }

  async createEvaluation(insertEvaluation: InsertEvaluation): Promise<Evaluation> {
    const [evaluation] = await db.insert(evaluations).values(insertEvaluation).returning();
    return evaluation;
  }

  async getEvaluationByEncounterId(encounterId: string): Promise<Evaluation | undefined> {
    const [evaluation] = await db.select().from(evaluations).where(eq(evaluations.encounterId, encounterId));
    return evaluation || undefined;
  }

  async getUserProgress(userId: string): Promise<UserProgress | undefined> {
    const [progress] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    return progress || undefined;
  }

  async updateUserProgress(userId: string, insertProgress: InsertUserProgress): Promise<UserProgress> {
    const existing = await this.getUserProgress(userId);
    
    if (existing) {
      const [updated] = await db
        .update(userProgress)
        .set({ ...insertProgress, updatedAt: new Date() })
        .where(eq(userProgress.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userProgress)
        .values({ ...insertProgress, userId })
        .returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
