import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export const fieldErrors = (error: ZodError) =>
  Object.fromEntries(error.issues.map(i => [String(i.path[0] ?? "form"), i.message]));

export const badRequest = (error: ZodError) =>
  NextResponse.json({ error: "Validation failed", errors: fieldErrors(error) }, { status: 400 });

export const unauthorized = () => NextResponse.json({ error: "Please log in" }, { status: 401 });

export const notFound = () => NextResponse.json({ error: "Transaction not found" }, { status: 404 });

export const serverError = (error: unknown) => {
  console.error(error);
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
};

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
