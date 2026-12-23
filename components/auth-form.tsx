"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Icon } from "./icon";
import { loginSchema, registerSchema } from "@/lib/validation";

const DEMO = { email: "demo@ledgerly.app", password: "Demo@1234" };

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setMessage("");
    const parsed = (isRegister ? registerSchema : loginSchema).safeParse(values);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map(i => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      if (isRegister) {
        const response = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        if (!response.ok) {
          const data = await response.json().catch(() => null);
          if (data?.errors) setErrors(data.errors);
          else setMessage(data?.error ?? "Could not create the account.");
          return;
        }
      }
      const result = await signIn("credentials", { email: parsed.data.email, password: parsed.data.password, redirect: false });
      if (!result || result.error) {
        setMessage(isRegister ? "Account created. Please log in." : "Invalid email or password.");
        if (isRegister) router.push("/login");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const set = (key: "name" | "email" | "password") => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues({ ...values, [key]: e.target.value });

  return <main className="auth-page"><section className="auth-card">
    <div className="brand"><span className="brand-icon"><Icon name="wallet"/></span><span>Ledgerly</span></div>
    <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
    <p className="auth-sub">{isRegister ? "Track your income and expenses in one place." : "Log in to see your transactions."}</p>
    <form onSubmit={submit} noValidate>
      {isRegister && <label>Name<input autoComplete="name" value={values.name} onChange={set("name")}/><em>{errors.name}</em></label>}
      <label>Email<input type="email" autoComplete="email" value={values.email} onChange={set("email")}/><em>{errors.email}</em></label>
      <label>Password<input type="password" autoComplete={isRegister ? "new-password" : "current-password"} value={values.password} onChange={set("password")}/><em>{errors.password}</em></label>
      {message && <p className="auth-message" role="alert">{message}</p>}
      <button className="primary" type="submit" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}</button>
    </form>
    {!isRegister && <button className="secondary demo-btn" type="button" onClick={() => { setValues({ ...values, ...DEMO }); setErrors({}); }}>Use demo account</button>}
    <p className="auth-switch">{isRegister ? <>Already have an account? <Link href="/login">Log in</Link></> : <>New here? <Link href="/register">Create an account</Link></>}</p>
  </section></main>;
}
