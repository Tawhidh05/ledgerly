import { categories, colors, money, type Transaction } from "@/lib/ledger";

const displayDate = (date: string) => new Date(date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

type Props = {
  view: "dashboard" | "transactions"; rows: Transaction[]; filteredCount: number;
  type: string; category: string; month: string;
  setType: (v: string) => void; setCategory: (v: string) => void; setMonth: (v: string) => void;
  onViewAll: () => void; onExport: () => void; onDetails: (t: Transaction) => void;
  onEdit: (t: Transaction) => void; onDelete: (t: Transaction) => void;
};
export function TransactionTable({ view, rows, filteredCount, type, category, month, setType, setCategory, setMonth, onViewAll, onExport, onDetails, onEdit, onDelete }: Props) {
  return <section className="panel table-panel">
        <div className="panel-head"><div><h2>{view === "dashboard" ? "Recent transactions" : "All transactions"}</h2><p>{view === "dashboard" ? "Your latest financial activity" : filteredCount + " matching transactions"}</p></div>
          {view === "dashboard" ? <button className="text-btn" onClick={() => onViewAll()}>View all →</button> : <button className="secondary" onClick={onExport}>Export CSV</button>}</div>
        {view === "transactions" && <div className="filters">
          <select aria-label="Filter type" value={type} onChange={e => setType(e.target.value)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expense</option></select>
          <select aria-label="Filter category" value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
          <input aria-label="Filter month" type="month" value={month} onChange={e => setMonth(e.target.value)}/>
          <button className="text-btn" onClick={() => { setType("all"); setCategory("all"); setMonth(""); }}>Clear</button>
        </div>}
        {rows.length ? <div className="table-scroll"><table><thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Type</th><th>Amount</th><th>Actions</th></tr></thead><tbody>{rows.map(t => <tr key={t.id}>
          <td><button className="title-btn" onClick={() => { onDetails(t); }}><span className="category-mark" style={{ background: colors[t.category] + "22", color: colors[t.category] }}>{t.title.charAt(0).toUpperCase()}</span>{t.title}</button></td>
          <td>{t.category}</td><td>{displayDate(t.date)}</td><td><span className={"badge " + t.type}>{t.type}</span></td><td className={"amount " + t.type}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</td>
          <td><div className="actions"><button onClick={() => onEdit(t)}>Edit</button><button onClick={() => { onDelete(t); }}>Delete</button></div></td>
        </tr>)}</tbody></table></div> : <div className="empty">No transactions found. Add one or change your filters.</div>}
      </section>;
}
