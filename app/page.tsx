import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Ledger from "@/components/ledger";

// Logged-out visitors are redirected to /login. The check runs on the server,
// and every API route checks the session again.
async function Workspace() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  return <Ledger user={{ name: session.user.name, email: session.user.email }} />;
}

export default function Home() {
  return <Suspense fallback={<div className="boot" role="status">Loading your workspace…</div>}><Workspace /></Suspense>;
}
