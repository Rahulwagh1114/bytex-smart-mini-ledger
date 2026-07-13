import { z } from "zod";

const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const dateNotFuture = (value) => value <= new Date().toISOString().slice(0, 10);

export const transactionCreateSchema = z.object({
  title: z.string().trim().min(2).max(120),
  amount: z.coerce.number().positive().max(9999999999),
  type: z.enum(["income", "expense"]),
  category: z.string().trim().min(2).max(60),
  transactionDate: z
    .string()
    .regex(dateRegex, "Use YYYY-MM-DD")
    .refine(dateNotFuture, "Transaction date cannot be in the future"),
  note: z.string().trim().max(500).optional().nullable(),
});

export const transactionUpdateSchema = transactionCreateSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Provide at least one field");

export const budgetSchema = z.object({
  category: z.string().trim().min(2).max(60),
  month: z.string().regex(monthRegex, "Use YYYY-MM"),
  limitAmount: z.coerce.number().positive().max(9999999999),
});

export const budgetUpdateSchema = budgetSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Provide at least one field");

export const monthQuerySchema = z.object({
  month: z.string().regex(monthRegex, "Use YYYY-MM").optional(),
});
