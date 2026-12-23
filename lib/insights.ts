import { z } from "zod";
import { categories, money, spending, type Transaction } from "./ledger";

export const analysisInput = z.array(z.object({
  name: z.enum(categories),
  value: z.number().finite().positive().max(1e12),
})).max(categories.length);

export const insightSchema = z.object({
  summary: z.string().min(1).max(600),
  pattern: z.string().min(1).max(600),
  suggestions: z.array(z.string().min(1).max(300)).length(2),
});
export type Insight = z.infer<typeof insightSchema>;
export type SpendingTotals = z.infer<typeof analysisInput>;

export function categoryTotals(items: Transaction[]): SpendingTotals {
  return spending(items).map(({ name, value }) => ({ name, value }));
}

export function fallbackInsight(totals: SpendingTotals): Insight {
  const ranked = [...totals].sort((a, b) => b.value - a.value);
  const total = ranked.reduce((sum, item) => sum + item.value, 0);
  if (!total) return {
    summary: "No expenses have been recorded yet.",
    pattern: "There is not enough spending data to identify a pattern.",
    suggestions: ["Record expenses as they occur.", "Review your categories after collecting a week of entries."],
  };
  const top = ranked[0];
  const share = Math.round(top.value / total * 100);
  return {
    summary: `${top.name} is the largest spending category at ${money(top.value)}.`,
    pattern: `${share}% of recorded expenses are in ${top.name}, across ${ranked.length} spending categories.`,
    suggestions: [`Review recent ${top.name.toLowerCase()} purchases for recurring costs.`, "Set a monthly spending target and compare it with your recorded expenses."],
  };
}
