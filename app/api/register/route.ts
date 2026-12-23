import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { registerSchema } from "@/lib/validation";
import { badRequest, readJson, serverError } from "@/lib/api";

export async function POST(request: Request) {
  const parsed = registerSchema.safeParse(await readJson(request));
  if (!parsed.success) return badRequest(parsed.error);

  try {
    await connectDB();
    const { name, email, password } = parsed.data;

    if (await User.exists({ email })) {
      return NextResponse.json(
        { error: "Validation failed", errors: { email: "An account with this email already exists" } },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ name, email, passwordHash });
    return NextResponse.json({ message: "Account created" }, { status: 201 });
  } catch (error) {
    // 11000 = duplicate key, which happens if two sign-ups race with the same email.
    if (typeof error === "object" && error && "code" in error && error.code === 11000) {
      return NextResponse.json(
        { error: "Validation failed", errors: { email: "An account with this email already exists" } },
        { status: 409 }
      );
    }
    return serverError(error);
  }
}
