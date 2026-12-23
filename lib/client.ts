import type { Transaction, TransactionInput } from "@/lib/ledger";
import { insightSchema, type Insight, type SpendingTotals } from "@/lib/insights";

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly fields?: Record<string, string>) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  } catch {
    throw new ApiError("Network error. Check your connection and try again.", 0);
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const body = (data ?? {}) as { error?: string; errors?: Record<string, string> };
    throw new ApiError(body.error ?? "Request failed", response.status, body.errors);
  }
  return data as T;
}

export type InsightSource = "gemini" | "rules";

export const api = {
  list: () => request<Transaction[]>("/api/transactions"),
  create: (input: TransactionInput) =>
    request<Transaction>("/api/transactions", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, input: TransactionInput) =>
    request<Transaction>(`/api/transactions/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  remove: (id: string) => request<{ message: string }>(`/api/transactions/${id}`, { method: "DELETE" }),
  async analyze(totals: SpendingTotals): Promise<{ insight: Insight; source: InsightSource }> {
    const data = await request<Record<string, unknown>>("/api/analyze", { method: "POST", body: JSON.stringify(totals) });
    return { insight: insightSchema.parse(data), source: data.source === "gemini" ? "gemini" : "rules" };
  },
};
