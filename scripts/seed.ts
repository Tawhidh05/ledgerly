// Creates the demo account and sample data.
// Run:  npx tsx --env-file=.env.local scripts/seed.ts
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import TransactionModel from "@/models/Transaction";
import { demoTransactions } from "@/lib/ledger";

const DEMO_EMAIL = "demo@ledgerly.app";
const DEMO_PASSWORD = "Demo@1234";

function lastMonth(day: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - 1, day, 12).toISOString().slice(0, 10);
}

async function main() {
  await connectDB();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const user = await User.findOneAndUpdate(
    { email: DEMO_EMAIL },
    { name: "Demo User", email: DEMO_EMAIL, passwordHash },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await TransactionModel.deleteMany({ userId: user._id });

  const thisMonth = demoTransactions().map(({ title, amount, type, category, date, note }) => ({
    title, amount, type, category, date, note,
  }));
  const previousMonth = [
    { title: "Monthly salary", amount: 4200, type: "income", category: "Salary", date: lastMonth(1), note: "" },
    { title: "Apartment rent", amount: 1250, type: "expense", category: "Bills", date: lastMonth(2), note: "" },
    { title: "Groceries", amount: 140.2, type: "expense", category: "Food", date: lastMonth(6), note: "" },
    { title: "Winter jacket", amount: 180, type: "expense", category: "Shopping", date: lastMonth(12), note: "Sale" },
    { title: "Metro pass", amount: 45, type: "expense", category: "Transport", date: lastMonth(14), note: "" },
    { title: "Dinner out", amount: 62, type: "expense", category: "Food", date: lastMonth(20), note: "" },
  ];

  await TransactionModel.insertMany([...thisMonth, ...previousMonth].map(t => ({ ...t, userId: user._id })));

  console.log(`Seeded ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  await mongoose.disconnect();
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
