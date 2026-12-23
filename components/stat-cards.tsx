import { Icon } from "./icon";
import { money, totals, type Transaction } from "@/lib/ledger";

export function StatCards({ items }: { items: Transaction[] }) {
  const stats = totals(items);
  return <section className="stats" aria-label="Financial overview">
          {[
            ["Current balance", money(stats.balance), "wallet", "violet"],
            ["Total income", money(stats.income), "up", "green"],
            ["Total expense", money(stats.expense), "down", "orange"],
            ["Transactions", String(items.length), "list", "blue"],
          ].map(([label, value, icon, color]) => <article className="stat" key={label}><span className={"stat-icon " + color}><Icon name={icon}/></span><span className="stat-label">{label}</span><strong>{value}</strong></article>)}
        </section>;
}
