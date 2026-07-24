import { z } from "zod";
import { documentTypes } from "@/src/constants/application";

const identifier = z.string().min(1);
const status = z.string().min(1);

export const clientSchema = z.object({
  id: identifier.optional(),
  name: z.string().trim().min(1).max(120),
  email: z.email().optional().or(z.literal("")),
  status,
});

export const returnSchema = z.object({
  id: identifier.optional(),
  clientId: identifier,
  taxYear: z.number().int().min(1900).max(2200),
  status,
  progress: z.number().min(0).max(100),
  dueAt: z.iso.datetime().optional(),
});

export const taskSchema = z.object({
  id: identifier.optional(),
  title: z.string().trim().min(1).max(200),
  status,
  priority: z.enum(["low", "medium", "high", "urgent"]),
  assigneeId: identifier.optional(),
  dueAt: z.iso.datetime().optional(),
});

export const documentSchema = z.object({
  id: identifier.optional(),
  name: z.string().trim().min(1),
  type: z.enum(documentTypes),
  status,
  sizeBytes: z.number().int().nonnegative(),
});

export const recommendationSchema = z.object({
  id: identifier.optional(),
  title: z.string().min(1),
  summary: z.string().min(1),
  confidence: z.number().min(0).max(1),
  status: z.enum(["pending", "accepted", "rejected"]),
});

export const messageSchema = z.object({
  body: z.string().trim().min(1).max(10_000),
  conversationId: identifier,
});

export const searchSchema = z.object({
  query: z.string().trim().max(250),
  types: z.array(z.string()).default([]),
  page: z.number().int().positive().default(1),
});

export type ClientInput = z.infer<typeof clientSchema>;
export type ReturnInput = z.infer<typeof returnSchema>;
export type TaskInput = z.infer<typeof taskSchema>;
export type DocumentInput = z.infer<typeof documentSchema>;
export type RecommendationInput = z.infer<typeof recommendationSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
