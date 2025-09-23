import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  text,
  varchar,
  timestamp,
  integer,
  decimal,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Audit results table - stores completed audit sessions
export const auditResults = pgTable("audit_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: varchar("title").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tasks table - stores individual tasks within an audit
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  auditResultId: varchar("audit_result_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  category: varchar("category").notNull().default(""),
  
  // Impact ratings
  timeInvestment: integer("time_investment").notNull().default(1),
  revenueInfluence: integer("revenue_influence").notNull().default(1),
  outputValue: integer("output_value").notNull().default(1),
  
  // Readiness ratings
  complexity: integer("complexity").notNull().default(1),
  skillRequirement: integer("skill_requirement").notNull().default(1),
  ballDropRisk: integer("ball_drop_risk").notNull().default(1),
  
  // Calculated scores
  impactScore: decimal("impact_score", { precision: 10, scale: 2 }).notNull(),
  readinessScore: decimal("readiness_score", { precision: 10, scale: 2 }).notNull(),
  priorityIndex: decimal("priority_index", { precision: 10, scale: 2 }).notNull(),
  recommendation: varchar("recommendation").notNull(),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const auditResultsRelations = relations(auditResults, ({ one, many }) => ({
  user: one(users, {
    fields: [auditResults.userId],
    references: [users.id],
  }),
  tasks: many(tasks),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  auditResult: one(auditResults, {
    fields: [tasks.auditResultId],
    references: [auditResults.id],
  }),
}));

// Zod schemas
export const upsertUserSchema = createInsertSchema(users).omit({ 
  createdAt: true, 
  updatedAt: true 
});

export const insertAuditResultSchema = createInsertSchema(auditResults).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertTaskSchema = createInsertSchema(tasks).omit({ 
  id: true, 
  createdAt: true 
});

// Schema for creating tasks from client (without auditResultId)
export const createTaskSchema = insertTaskSchema.omit({
  auditResultId: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertAuditResult = z.infer<typeof insertAuditResultSchema>;
export type AuditResult = typeof auditResults.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type CreateTask = z.infer<typeof createTaskSchema>;
export type Task = typeof tasks.$inferSelect;

// Combined types for API
export type AuditResultWithTasks = AuditResult & {
  tasks: Task[];
};

// Interface for the task scoring that matches the frontend
export interface TaskScore {
  name: string;
  category: string;
  timeInvestment: number;
  revenueInfluence: number;
  outputValue: number;
  complexity: number;
  skillRequirement: number;
  ballDropRisk: number;
  impactScore: number;
  readinessScore: number;
  priorityIndex: number;
  recommendation: string;
}
