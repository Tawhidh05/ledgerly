import { Icon } from "./icon";
import type { Insight } from "@/lib/insights";
import type { InsightSource } from "@/lib/client";

export function InsightCard({ summary, source, analyzing, month, onMonth, onAnalyze }: {
  summary: Insight | null; source: InsightSource | null; analyzing: boolean;
  month: string; onMonth: (value: string) => void; onAnalyze: () => void;
}) {
  return <section className="insight">
    <span className="insight-icon"><Icon name="spark"/></span>
    <div aria-live="polite"><h2>Spending insights{source && <span className="source-tag">{source === "gemini" ? "AI · Gemini" : "Rule-based"}</span>}</h2>
      {summary ? <><p>{summary.summary}</p><p>{summary.pattern}</p>
        <ul>{summary.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul></>
        : <p>Get a quick summary of your spending patterns and suggestions. Pick a month for a monthly summary.</p>}
    </div>
    <div className="insight-actions">
      <input aria-label="Month to analyze" type="month" value={month} onChange={e => onMonth(e.target.value)}/>
      <button className="secondary" onClick={onAnalyze} disabled={analyzing}>{analyzing ? "Analyzing…" : "Analyze my spending"}</button>
    </div>
  </section>;
}
