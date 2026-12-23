 "use client";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Icon } from "./icon";
import { money, spending, totals, type Transaction } from "@/lib/ledger";

export function Charts({ items }: { items: Transaction[] }) {
  const stats = totals(items);
  const ranked = spending(items);
  return <section className="charts">
          <article className="panel"><div className="panel-head"><div><h2>Spending breakdown</h2><p>Expenses by category</p></div><Icon name="chart"/></div>
            {ranked.length ? <div className="donut-wrap"><div className="donut"><ResponsiveContainer width="100%" height={210}><PieChart><Pie data={ranked} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={3}>{ranked.map(c => <Cell key={c.name} fill={c.color}/>)}</Pie><Tooltip formatter={v => money(Number(v))}/></PieChart></ResponsiveContainer></div>
            <div className="legend">{ranked.map(c => <div key={c.name}><span className="dot" style={{ background: c.color }}/><span>{c.name}</span><b>{money(c.value)}</b></div>)}</div></div> : <p className="empty">No expenses yet.</p>}
          </article>
          <article className="panel"><div className="panel-head"><div><h2>Income vs expense</h2><p>Overall cash flow</p></div><Icon name="chart"/></div>
            <ResponsiveContainer width="100%" height={210}><BarChart data={[{ name: "Income", amount: stats.income }, { name: "Expense", amount: stats.expense }]} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7ef"/><XAxis dataKey="name" axisLine={false} tickLine={false}/><YAxis width={58} axisLine={false} tickLine={false} tickFormatter={v => "$" + (v / 1000).toFixed(1) + "k"}/><Tooltip formatter={v => money(Number(v))}/><Bar dataKey="amount" radius={[7,7,0,0]} maxBarSize={65}><Cell fill="#65b9a1"/><Cell fill="#8272dc"/></Bar></BarChart></ResponsiveContainer>
          </article>
        </section>;
}
