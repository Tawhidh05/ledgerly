import type { FormEvent } from "react";
import { categories, type TransactionInput } from "@/lib/ledger";

export function TransactionForm({ form, setForm, errors, saving = false, onSave, onCancel }: {
  form: TransactionInput; setForm: (form: TransactionInput) => void; errors: Record<string, string>;
  saving?: boolean; onSave: (e: FormEvent) => void; onCancel: () => void;
}) {
  return <form onSubmit={onSave}>
        <label>Title<input autoFocus value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/><em>{errors.title}</em></label>
        <label>Amount<input type="number" step="0.01" value={form.amount || ""} onChange={e => setForm({ ...form, amount: Number(e.target.value) })}/><em>{errors.amount}</em></label>
        <div className="form-grid"><label>Type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as TransactionInput["type"] })}><option value="expense">Expense</option><option value="income">Income</option></select></label>
        <label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as TransactionInput["category"] })}>{categories.map(c => <option key={c}>{c}</option>)}</select></label></div>
        <label>Date<input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}/><em>{errors.date}</em></label>
        <label>Short note<textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}/><em>{errors.note}</em></label>
        <em>{errors.form}</em>
        <div className="dialog-actions"><button type="button" className="secondary" onClick={onCancel}>Cancel</button><button className="primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save transaction"}</button></div>
      </form>;
}
