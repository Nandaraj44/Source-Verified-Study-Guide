import { pgTable, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studyWorkspaces = pgTable("study_workspaces", {
  id: text("id").primaryKey(),
  payload: jsonb("payload").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
export const insertStudyWorkspaceSchema = createInsertSchema(studyWorkspaces);
export type InsertStudyWorkspace = z.infer<typeof insertStudyWorkspaceSchema>;
export type StudyWorkspace = typeof studyWorkspaces.$inferSelect;
