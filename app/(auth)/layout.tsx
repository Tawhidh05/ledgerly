import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Logged-in users who open /login or /register go straight to the app.
async function RedirectIfLoggedIn() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/");
  return null;
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>
    <Suspense fallback={null}><RedirectIfLoggedIn /></Suspense>
    {children}
  </>;
}
