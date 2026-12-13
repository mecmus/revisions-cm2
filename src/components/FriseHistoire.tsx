import { REPERES, THEMES } from "@/lib/histoire";

const BORD: Record<string, string> = { t1: "border-red-500", t2: "border-sky-500", t3: "border-amber-500", t4: "border-slate-500", t5: "border-violet-500", t6: "border-emerald-500" };

/** Frise chronologique : tous les repères, triés, ceux du programme en gras. */
export default function FriseHistoire() {
  const sorted = [...REPERES].sort((a, b) => a.ordre - b.ordre);
  return (
    <details className="rounded-3xl bg-white p-6 shadow">
      <summary className="cursor-pointer text-xl font-extrabold">🕰️ La frise des repères</summary>
      <p className="mt-2 text-sm text-slate-500">Les repères du programme sont en gras avec ⭐. Les autres aident à comprendre.</p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {THEMES.map((t) => <span key={t.id} className={`rounded-full border-l-4 bg-slate-50 px-2 py-1 ${BORD[t.id]}`}>{t.emoji} {t.court}</span>)}
      </div>
      <ol className="mt-4 space-y-2">
        {sorted.map((r) => (
          <li key={r.id} className={`flex gap-3 rounded-xl border-l-4 bg-slate-50 p-3 ${BORD[r.theme]}`}>
            <span className={`w-36 shrink-0 ${r.officiel ? "font-extrabold" : "font-semibold text-slate-600"}`}>{r.officiel && "⭐ "}{r.date}</span>
            <span className={r.officiel ? "font-semibold" : "text-slate-700"}>{r.texte}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}
