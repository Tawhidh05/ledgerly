import { NextResponse } from "next/server";
import type { QueryFilter } from "mongoose";
import { connectDB } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import TransactionModel, { toTransaction, type TransactionAttrs } from "@/models/Transaction";
import { transactionSchema } from "@/lib/ledger";
import { transactionQuerySchema } from "@/lib/validation";
import { badRequest, readJson, serverError, unauthorized } from "@/lib/api";

// GET /api/transactions?type=expense&category=Food&month=2026-12
export async function GET(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  // Keep only real filter values; the UI's "all" and empty values mean "no filter".
  const raw: Record<string, string> = {};
  for (const [key, value] of new URL(request.url).searchParams) {
    if (value && value !== "all") raw[key] = value;
  }
  const query = transactionQuerySchema.safeParse(raw);
  if (!query.success) return badRequest(query.error);

  try {
    await connectDB();
    const filter: QueryFilter<TransactionAttrs> = { userId };
    if (query.data.type) filter.type = query.data.type;
    if (query.data.category) filter.category = query.data.category;
    if (query.data.month) filter.date = { $regex: `^${query.data.month}` };

    const docs = await TransactionModel.find(filter).sort({ date: -1, createdAt: -1 }).lean();
    return NextResponse.json(docs.map(toTransaction));
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const parsed = transactionSchema.safeParse(await readJson(request));
  if (!parsed.success) return badRequest(parsed.error);

  try {
    await connectDB();
    const doc = await TransactionModel.create({ ...parsed.data, userId });
    return NextResponse.json(toTransaction(doc), { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
