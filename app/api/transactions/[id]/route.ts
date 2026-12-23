import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import TransactionModel, { toTransaction } from "@/models/Transaction";
import { transactionSchema } from "@/lib/ledger";
import { badRequest, notFound, readJson, serverError, unauthorized } from "@/lib/api";

type Context = { params: Promise<{ id: string }> };

// Every query below filters by BOTH _id and userId. If the transaction belongs to someone
// else, it simply isn't found, so the answer is 404 and nothing about it is revealed.

export async function GET(_request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return notFound();

  try {
    await connectDB();
    const doc = await TransactionModel.findOne({ _id: id, userId }).lean();
    return doc ? NextResponse.json(toTransaction(doc)) : notFound();
  } catch (error) {
    return serverError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return notFound();

  const parsed = transactionSchema.safeParse(await readJson(request));
  if (!parsed.success) return badRequest(parsed.error);

  try {
    await connectDB();
    const doc = await TransactionModel.findOneAndUpdate({ _id: id, userId }, parsed.data, {
      new: true,
      runValidators: true,
    }).lean();
    return doc ? NextResponse.json(toTransaction(doc)) : notFound();
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return notFound();

  try {
    await connectDB();
    const doc = await TransactionModel.findOneAndDelete({ _id: id, userId }).lean();
    return doc ? NextResponse.json({ message: "Transaction deleted" }) : notFound();
  } catch (error) {
    return serverError(error);
  }
}
