"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";
import { Icon } from "./icon";
import { categoryTotals, fallbackInsight, type Insight } from "@/lib/insights";
import { api, ApiError, type InsightSource } from "@/lib/client";
import { StatCards } from "./stat-cards";
import { Charts } from "./charts";
import { InsightCard } from "./insight-card";
import { TransactionTable } from "./transaction-table";
import { TransactionForm } from "./transaction-form";
import { money, transactionSchema, type Transaction, type TransactionInput } from "@/lib/ledger";

const themeKey = "ledgerly-theme";
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};
const blank = (): TransactionInput => ({ title: "", amount: 0, type: "expense", category: "Food", date: "", note: "" });
const displayDate = (date: string) => new Date(date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const toLogin = () => { void signOut({ callbackUrl: "/login" }); };

type Notice = { text: string; kind: "success" | "error" };

export default function Ledger({ user }: { user: { name?: string | null; email?: string | null } }) {
  const [items, setItems] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [dark, setDark] = useState(false);
  const [view, setView] = useState<"dashboard" | "transactions">("dashboard");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState("");
  const [form, setForm] = useState<TransactionInput>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [modal, setModal] = useState<"form" | "details" | "delete" | null>(null);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [summary, setSummary] = useState<Insight | null>(null);
  const [source, setSource] = useState<InsightSource | null>(null);
  const [insightMonth, setInsightMonth] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    api.list()
      .then(data => {
        if (!active) return;
        setItems(data);
        setDark(localStorage.getItem(themeKey) === "dark");
        setStatus("ready");
      })
      .catch(error => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) return toLogin();
        setStatus("error");
      });
    return () => { active = false; };
  }, [reloadKey]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (!modal) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setModal(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [modal]);

  const filtered = useMemo(() => items.filter(t =>
    (type === "all" || t.type === type) && (category === "all" || t.category === category) &&
    (!month || t.date.startsWith(month))
  ).sort((a, b) => b.date.localeCompare(a.date)), [items, type, category, month]);

  function fail(error: unknown, fallback: string) {
    if (error instanceof ApiError) {
      if (error.status === 401) return toLogin();
      if (error.fields) return setErrors(error.fields);
      return setNotice({ text: error.message, kind: "error" });
    }
    setNotice({ text: fallback, kind: "error" });
  }
  function retry() { setStatus("loading"); setReloadKey(k => k + 1); }
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem(themeKey, next ? "dark" : "light");
  }
  function openForm(t?: Transaction) {
    setEditing(t?.id ?? null);
    setForm(t ? { title: t.title, amount: t.amount, type: t.type, category: t.category, date: t.date, note: t.note } : { ...blank(), date: today() });
    setErrors({});
    setModal("form");
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const result = transactionSchema.safeParse(form);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map(i => [String(i.path[0]), i.message])));
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        const updated = await api.update(editing, result.data);
        setItems(old => old.map(t => t.id === updated.id ? updated : t));
      } else {
        const created = await api.create(result.data);
        setItems(old => [created, ...old]);
      }
      setNotice({ text: editing ? "Transaction updated." : "Transaction added.", kind: "success" });
      setSummary(null);
      setModal(null);
    } catch (error) {
      fail(error, "Could not save the transaction.");
    } finally {
      setSaving(false);
    }
  }
  async function remove() {
    if (!selected || deleting) return;
    setDeleting(true);
    try {
      await api.remove(selected.id);
      setItems(old => old.filter(t => t.id !== selected.id));
      setSummary(null);
      setNotice({ text: "Transaction deleted.", kind: "success" });
      setModal(null);
    } catch (error) {
      fail(error, "Could not delete the transaction.");
      setModal(null);
    } finally {
      setDeleting(false);
    }
  }
  function exportCsv() {
    const escape = (s: string | number) => '"' + String(s).replace(/"/g, '""') + '"';
    const csv = [["Title", "Amount", "Type", "Category", "Date", "Note"].map(escape).join(","),
      ...filtered.map(t => [t.title, t.amount, t.type, t.category, t.date, t.note].map(escape).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "transactions.csv"; a.click(); URL.revokeObjectURL(url);
  }
  async function analyze() {
    setAnalyzing(true);
    const scoped = insightMonth ? items.filter(t => t.date.startsWith(insightMonth)) : items;
    const totals = categoryTotals(scoped);
    try {
      const result = await api.analyze(totals);
      setSummary(result.insight);
      setSource(result.source);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return toLogin();
      setSummary(fallbackInsight(totals));
      setSource("rules");
    } finally {
      setAnalyzing(false);
    }
  }
  const rows = view === "dashboard" ? [...items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5) : filtered;
  const initial = (user.name || user.email || "L").charAt(0).toUpperCase();
  return <div className={dark ? "shell dark-theme" : "shell"}>
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Icon name="wallet"/></span><span>Ledgerly</span></div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">
        <button className={view === "dashboard" ? "nav active" : "nav"} onClick={() => setView("dashboard")}><Icon name="grid"/>Dashboard</button>
        <button className={view === "transactions" ? "nav active" : "nav"} onClick={() => setView("transactions")}><Icon name="list"/>Transactions</button>
      </nav>
      <div className="side-actions">
        <button className="theme-toggle" onClick={toggleTheme} aria-pressed={dark}>{dark ? "Light mode" : "Dark mode"}</button>
        <button className="theme-toggle" onClick={() => signOut({ callbackUrl: "/login" })}>Sign out</button>
      </div>
      <div className="sidebar-bottom"><span className="avatar">{initial}</span><div className="who"><strong>{user.name || "My account"}</strong><small>{user.email}</small></div></div>
    </aside>
    <main className="main">
      <header className="top"><div><div className="eyebrow">PERSONAL FINANCE</div><h1>{view === "dashboard" ? "Dashboard" : "Transactions"}</h1><p>{view === "dashboard" ? "Your financial activity at a glance." : "Manage and review your income and expenses."}</p></div>
        <button className="primary" onClick={() => openForm()}><Icon name="plus"/>Add transaction</button></header>
      {status === "loading" && <div className="panel state" role="status">Loading your transactions…</div>}
      {status === "error" && <div className="panel state" role="alert">We could not load your transactions. <button className="text-btn" onClick={retry}>Try again</button></div>}
      {status === "ready" && <>
      {view === "dashboard" && <>
        <StatCards items={items}/>
        <Charts items={items}/>
        <InsightCard summary={summary} source={source} analyzing={analyzing} month={insightMonth} onMonth={setInsightMonth} onAnalyze={analyze}/>
      </>}
      <TransactionTable view={view} rows={rows} filteredCount={filtered.length}
        type={type} category={category} month={month} setType={setType} setCategory={setCategory} setMonth={setMonth}
        onViewAll={() => setView("transactions")} onExport={exportCsv} onEdit={openForm}
        onDetails={t => { setSelected(t); setModal("details"); }}
        onDelete={t => { setSelected(t); setModal("delete"); }}/></>}
      <footer>Ledgerly · Personal expense tracker</footer>
    </main>
    {notice && <div role="status" className={notice.kind === "error" ? "toast error" : "toast"}>{notice.text}</div>}
    {modal && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null); }}><section role="dialog" aria-modal="true" aria-label={modal === "form" ? "Transaction form" : "Transaction details"} className="dialog">
      <div className="dialog-head"><h2>{modal === "form" ? editing ? "Edit transaction" : "Add transaction" : modal === "delete" ? "Delete transaction?" : "Transaction details"}</h2><button className="close" aria-label="Close" onClick={() => setModal(null)}>×</button></div>
      {modal === "form" && <TransactionForm form={form} setForm={setForm} errors={errors} saving={saving} onSave={save} onCancel={() => setModal(null)}/>}
      {modal === "delete" && <><p>Delete “{selected?.title}”? This cannot be undone.</p><div className="dialog-actions"><button className="secondary" onClick={() => setModal(null)}>Cancel</button><button className="danger" onClick={remove} disabled={deleting}>{deleting ? "Deleting…" : "Delete"}</button></div></>}
      {modal === "details" && selected && <><dl className="details">{[["Title", selected.title], ["Amount", money(selected.amount)], ["Type", selected.type], ["Category", selected.category], ["Date", displayDate(selected.date)], ["Note", selected.note || "—"]].map(([k,v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><button className="primary" onClick={() => openForm(selected)}>Edit transaction</button></>}
    </section></div>}
  </div>;
}
