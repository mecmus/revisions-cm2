"use client";
import { useState } from "react";
import { disponibles, isRight, KINDS, makeQuestions, SOURCE, THEMES, theme as themeOf, type Kind, type Question, type ThemeId } from "@/lib/histoire";
import { saveAttempt } from "@/lib/progress";
import { getCours } from "@/lib/cours";
import CoursLink from "./CoursLink";

type Answer = { q: Question; given: string | string[]; ok: boolean };
const fichesDe = (q: Question) => (q.type === "ordre" ? q.fiches : [q.cours]);
const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

export default function HistoireQuiz() {
  const [themes, setThemes] = useState<ThemeId[]>(THEMES.map((t) => t.id));
  const [kinds, setKinds] = useState<Kind[]>(KINDS.map((k) => k.id));
  const [qs, setQs] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [feedback, setFeedback] = useState<Answer | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const start = () => { setQs(makeQuestions(10, themes, kinds)); setAnswers([]); setFeedback(null); setOrder([]); };

  if (!qs) {
    const nb = disponibles(10, themes, kinds);
    return (
      <section className="space-y-5 rounded-3xl bg-white p-6 shadow">
        <div>
          <h2 className="font-bold">Thèmes</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {THEMES.map((t) => (
              <button key={t.id} onClick={() => setThemes((l) => toggle(l, t.id))} aria-pressed={themes.includes(t.id)}
                className={`btn ${themes.includes(t.id) ? "bg-red-700 text-white" : "bg-slate-100"}`}>{t.emoji} {t.court}</button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-bold">Type d&apos;exercice</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button key={k.id} onClick={() => setKinds((l) => toggle(l, k.id))} aria-pressed={kinds.includes(k.id)}
                className={`btn ${kinds.includes(k.id) ? "bg-red-700 text-white" : "bg-slate-100"}`}>{k.label}</button>
            ))}
          </div>
        </div>
        <button onClick={start} disabled={!themes.length || !kinds.length} className="btn bg-emerald-600 text-white disabled:opacity-40">▶️ {nb} question{nb > 1 ? "s" : ""}</button>
        <p className="text-xs text-slate-400">Source : {SOURCE}</p>
      </section>
    );
  }

  const i = answers.length;
  if (i >= qs.length) {
    const score = answers.filter((a) => a.ok).length;
    return (
      <section className="space-y-4">
        <div className="rounded-3xl bg-red-700 p-6 text-white shadow">
          <h2 className="text-2xl font-extrabold">{score === qs.length ? "🎉 Parfait, historien(ne) !" : `Score : ${score} / ${qs.length}`}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={start} className="btn bg-white text-red-800">🔁 Nouvelle série</button>
            <button onClick={() => setQs(null)} className="btn bg-white/20">⚙️ Changer les réglages</button>
          </div>
        </div>
        <ul className="space-y-2 rounded-3xl bg-white p-5 shadow">
          {answers.map((a, k) => (
            <li key={k}>{a.ok ? "✅" : "❌"} <b className="text-emerald-700">{a.q.type === "choix" ? `${a.q.enonce ? a.q.enonce + " → " : ""}${a.q.bonne}` : a.q.expl}</b>
              {!a.ok && a.q.type === "choix" && <span className="text-rose-600 line-through"> {a.given as string}</span>}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {[...new Set(answers.filter((a) => !a.ok).flatMap((a) => fichesDe(a.q)))].map((id) => <CoursLink key={id} id={id} label={`📘 ${getCours(id)?.titre}`} />)}
        </div>
      </section>
    );
  }

  const q = qs[i];
  const finish = (next: Answer[]) => {
    setAnswers(next); setFeedback(null); setOrder([]);
    if (next.length >= qs.length) {
      for (const t of [...new Set(next.map((a) => a.q.theme))]) {
        const des = next.filter((a) => a.q.theme === t);
        saveAttempt({ subject: "histoire", itemId: t, score: des.filter((a) => a.ok).length, max: des.length });
      }
    }
  };
  const give = (given: string | string[]) => setFeedback({ q, given, ok: isRight(q, given) });
  const tapFrise = (id: string) => {
    if (feedback || order.includes(id) || q.type !== "ordre") return;
    const next = [...order, id];
    setOrder(next);
    if (next.length === q.items.length) give(next);
  };

  return (
    <section className="space-y-4 rounded-3xl bg-white p-6 shadow">
      <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-red-600 transition-all" style={{ width: `${(i / qs.length) * 100}%` }} /></div>
      <p className="text-sm text-slate-500">Question {i + 1} / {qs.length} · {themeOf(q.theme)?.emoji} {themeOf(q.theme)?.court}</p>
      <p className="text-lg font-semibold text-slate-800">{q.consigne}</p>

      {q.type === "choix" ? (
        <>
          {q.enonce && <p className="rounded-2xl bg-amber-50 p-4 text-lg">{q.enonce}</p>}
          {q.indices && <ol className="list-decimal space-y-1 rounded-2xl bg-amber-50 p-4 pl-8 text-lg">{q.indices.map((x, k) => <li key={k}>{x}</li>)}</ol>}
          <div className="grid gap-2 sm:grid-cols-2">
            {q.choix.map((c) => {
              const state = !feedback ? "bg-slate-100 hover:bg-red-50" : c === q.bonne ? "bg-emerald-100 ring-2 ring-emerald-500" : c === feedback.given ? "bg-rose-100 ring-2 ring-rose-500" : "bg-slate-50 opacity-60";
              return <button key={c} disabled={!!feedback} onClick={() => give(c)} className={`btn text-left ${state}`}>{c}</button>;
            })}
          </div>
        </>
      ) : (
        <>
          <ul className="space-y-2">
            {q.items.map((it) => {
              const rank = order.indexOf(it.id) + 1;
              const good = feedback ? q.solution.indexOf(it.id) + 1 : 0;
              return (
                <li key={it.id}>
                  <button disabled={!!feedback || rank > 0} onClick={() => tapFrise(it.id)}
                    className={`btn flex w-full items-center gap-3 text-left ${feedback ? (rank === good ? "bg-emerald-100" : "bg-rose-100") : rank ? "bg-red-100" : "bg-slate-100 hover:bg-red-50"}`}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white font-bold">{rank || "·"}</span>{it.texte}
                  </button>
                </li>
              );
            })}
          </ul>
          {!feedback && order.length > 0 && <button onClick={() => setOrder([])} className="btn bg-slate-100">↩️ Recommencer</button>}
        </>
      )}

      {feedback && (
        <div className={`rounded-2xl p-4 ${feedback.ok ? "bg-emerald-50" : "bg-amber-50"}`}>
          <p className="text-lg font-bold">{feedback.ok ? "🎉 Bravo !" : "Pas tout à fait…"}</p>
          <p className="mt-1 text-slate-700">{q.expl}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {!feedback.ok && fichesDe(q).map((id) => <CoursLink key={id} id={id} label={`📘 ${getCours(id)?.titre}`} />)}
            <button onClick={() => finish([...answers, feedback])} className="btn bg-red-700 text-white" autoFocus>Suivant ➡️</button>
          </div>
        </div>
      )}
    </section>
  );
}
