import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { categories, type Transaction as ClientTransaction } from "@/lib/ledger";

const transactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    amount: { type: Number, required: true, min: 0.01 },
    type: { type: String, enum: ["income", "expense"], required: true },
    category: { type: String, enum: [...categories], required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    note: { type: String, default: "", maxlength: 300 },
  },
  { timestamps: true }
);

// Every query filters by userId, so this index serves the list, filters and month search.
transactionSchema.index({ userId: 1, date: -1 });

export type TransactionAttrs = InferSchemaType<typeof transactionSchema>;

const TransactionModel: Model<TransactionAttrs> =
  mongoose.models.Transaction ?? mongoose.model<TransactionAttrs>("Transaction", transactionSchema);
export default TransactionModel;

type TransactionLike = {
  _id: { toString(): string };
  title: string;
  amount: number;
  type: string;
  category: string;
  date: string;
  note?: string | null;
};

// Convert a database document to the same shape your UI already uses (id instead of _id).
export function toTransaction(doc: TransactionLike): ClientTransaction {
  return {
    id: doc._id.toString(),
    title: doc.title,
    amount: doc.amount,
    type: doc.type as ClientTransaction["type"],
    category: doc.category as ClientTransaction["category"],
    date: doc.date,
    note: doc.note ?? "",
  };
}
