import { z } from "zod";

export const categories = ["Food", "Transport", "Shopping", "Bills", "Salary", "Other"] as const;
export const transactionSchema = z.object({
  title: z.string().trim().min(1, "Enter a title").max(100),
  amount: z.number().finite().positive("Amount must be greater than zero"),
  type: z.enum(["income", "expense"]),
  category: z.enum(categories),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a date"),
  note: z.string().max(300),
});
export type TransactionInput = z.infer<typeof transactionSchema>;
export type Transaction = TransactionInput & { id: string };
export const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
export const colors: Record<string, string> = {
  Food: "#7964dd", Transport: "#43a99b", Shopping: "#e6a45b", Bills: "#6b93d6", Salary: "#67ad82", Other: "#a1a6b7",
};
export function totals(items: Transaction[]) {
  const income = items.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const expense = items.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  return { income, expense, balance: income - expense };
}
export function spending(items: Transaction[]) {
  return categories.map(category => ({
    name: category,
    value: items.filter(t => t.type === "expense" && t.category === category).reduce((a, t) => a + t.amount, 0),
    color: colors[category],
  })).filter(c => c.value > 0).sort((a, b) => b.value - a.value);
}
export function demoTransactions(): Transaction[] {
  const now = new Date();
  const date = (day: number) => new Date(now.getFullYear(), now.getMonth(), Math.min(day, now.getDate()), 12).toISOString().slice(0, 10);
  return [
    ["Monthly salary", 4200, "income", "Salary", 1],
    ["Apartment rent", 1250, "expense", "Bills", 2],
    ["Groceries", 86.4, "expense", "Food", 3],
    ["Metro pass", 45, "expense", "Transport", 4],
    ["Coffee & lunch", 24.5, "expense", "Food", 5],
    ["Headphones", 129, "expense", "Shopping", 6],
    ["Internet", 55, "expense", "Bills", 7],
    ["Taxi ride", 18, "expense", "Transport", 8],
    ["Freelance project", 650, "income", "Other", 9],
    ["Weekend groceries", 72.8, "expense", "Food", 10],
    ["Electricity", 64, "expense", "Bills", 11],
    ["Bookstore", 32, "expense", "Shopping", 12],
  ].map(([title, amount, type, category, day], i) => ({
    id: "demo-" + i, title: String(title), amount: Number(amount),
    type: type as Transaction["type"], category: category as Transaction["category"], date: date(Number(day)), note: "",
  }));
}
export function summarize(items: Transaction[]) {
  const ranked = spending(items);
  if (!ranked.length) return "There are no expenses in this period yet. Add an expense to see your spending summary.";
  const total = ranked.reduce((a, c) => a + c.value, 0);
  const top = ranked[0];
  return `${top.name} is your highest spending category at ${money(top.value)} (${Math.round(top.value / total * 100)}% of expenses). Review recurring ${top.name.toLowerCase()} costs and consider setting a monthly limit for this category.`;
}
