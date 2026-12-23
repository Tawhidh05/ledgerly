import { z } from "zod";
import { categories } from "@/lib/ledger";

const email = z.string().trim().toLowerCase().email("Enter a valid email");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60),
  email,
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long"),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const transactionQuerySchema = z.object({
  type: z.enum(["income", "expense"]).optional(),
  category: z.enum(categories).optional(),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use YYYY-MM").optional(),
});
