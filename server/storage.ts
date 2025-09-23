import {
  users,
  auditResults,
  tasks,
  type User,
  type UpsertUser,
  type AuditResult,
  type AuditResultWithTasks,
  type InsertAuditResult,
  type CreateTask,
  type Task,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// Storage interface for all operations
export interface IStorage {
  // User operations - Required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Audit results operations
  createAuditResult(userId: string, title: string, tasks: CreateTask[]): Promise<AuditResultWithTasks>;
  getUserAuditResults(userId: string): Promise<AuditResult[]>;
  getAuditResult(id: string): Promise<AuditResultWithTasks | undefined>;
  deleteAuditResult(id: string, userId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations - Required for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Audit results operations
  async createAuditResult(userId: string, title: string, taskData: CreateTask[]): Promise<AuditResultWithTasks> {
    // Create the audit result first
    const [auditResult] = await db
      .insert(auditResults)
      .values({
        userId,
        title,
      })
      .returning();

    // Create all tasks for this audit result
    const createdTasks = await db
      .insert(tasks)
      .values(
        taskData.map(task => ({
          ...task,
          auditResultId: auditResult.id,
        }))
      )
      .returning();

    return {
      ...auditResult,
      tasks: createdTasks,
    };
  }

  async getUserAuditResults(userId: string): Promise<AuditResult[]> {
    return await db
      .select()
      .from(auditResults)
      .where(eq(auditResults.userId, userId))
      .orderBy(desc(auditResults.createdAt));
  }

  async getAuditResult(id: string): Promise<AuditResultWithTasks | undefined> {
    const [auditResult] = await db
      .select()
      .from(auditResults)
      .where(eq(auditResults.id, id));

    if (!auditResult) {
      return undefined;
    }

    const auditTasks = await db
      .select()
      .from(tasks)
      .where(eq(tasks.auditResultId, id));

    return {
      ...auditResult,
      tasks: auditTasks,
    };
  }

  async deleteAuditResult(id: string, userId: string): Promise<boolean> {
    // First verify the audit result belongs to the user
    const [auditResult] = await db
      .select()
      .from(auditResults)
      .where(eq(auditResults.id, id));

    if (!auditResult || auditResult.userId !== userId) {
      return false;
    }

    // Delete tasks first (foreign key constraint)
    await db.delete(tasks).where(eq(tasks.auditResultId, id));
    
    // Then delete the audit result
    await db.delete(auditResults).where(eq(auditResults.id, id));
    
    return true;
  }
}

export const storage = new DatabaseStorage();
