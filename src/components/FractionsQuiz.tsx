"use client";
import { useState } from "react";
import { check, makeQuestions, SOURCE, THEMES, type Question, type Theme } from "@/lib/fractions";
import { saveAttempt } from "@/lib/progress";
import CoursLink from "./CoursLink";
import FractionVisuel from "./FractionVisuel";
import TexteMaths from "./TexteMaths";

type Reponse = { q: Question; ok: boolean };
const champ = "w-20 rounded-xl border-2 border-sky-300 px-2 py-2 text-center text-2xl";

/** Saisie au clavier numérique : pas besoin de taper « / » ni « + ». */
function Saisie({ q, onValider }: { q: Question; onValider: (s: string) => void }) {
  const [n, setN] = useState(""), [a, setA] = useState(""), [b, setB] = useState("");
  const num = (label: string, v: string, set: (s: string) => void, focus = false) => (
    <input aria-label={label} value={v} onChange={(e) => set(e.target.value.replace(/\D/g, ""))} inputMode="numeric" autoComplete="off" autoFocus={focus} className={champ} />
  );
  const complet = q.saisie === "nombre" ? !!n : q.saisie === "mixte" ? !!(n && a && b) : !!(a && b);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (complet) onValider(q.saisie === "nombre" ? n : q.saisie === "mixte" ? `${n} + ${a}/${b}` : `${a}/${b}`); }} className="flex flex-wrap items-center gap-3">
      {(q.saisie === "nombre" || q.saisie === "mixte") && num(q.saisie === "mixte" ? "Nombre entier" : "Réponse", n, setN, true)}
      {q.saisie === "mixte" && <span className="text-3xl font-bold">+</span>}
      {q.saisie !== "nombre" && (
        <span className="inline-flex flex-col items-center gap-1">
          {num("Numérateur", a, setA, q.saisie === "fraction")}
          <span className="h-1 w-24 rounded bg-slate-800" />
          {num("Dénominateur", b, setB)}
        </span>
      )}
      <button disabled={!complet} className="btn bg-emerald-600 text-white disabled:opacity-40">✔️ Vérifier</button>
    </form>
  );
}

export default function FractionsQuiz() {
  const [qs, setQs] = useState<Question[] | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [reponses, setReponses] = useState<Reponse[]>([]);
  const [fb, setFb] = useState<{ ok: boolean; donne: string } | null>(null);
  const start = (t: Theme[]) => { setThemes(t); setQs(makeQuestions(10, t)); setReponses([]); setFb(null); };

  if (!qs) return (
    <section className="space-y-4 rounded-3xl bg-white p-6 shadow">
      <h2 className="text-xl font-extrabold">Choisis ton défi</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {THEMES.map((t) => (
          <button key={t.id} onClick={() => start([t.id])} className="rounded-2xl bg-sky-50 p-4 text-left hover:bg-sky-100">
            <span className="text-3xl">{t.emoji}</span> <b>{t.defi}</b><span className="block text-sm text-slate-500">{t.label}</span>
          </button>
        ))}
      </div>
      <button onClick={() => start(THEMES.map((t) => t.id))} className="btn w-full bg-emerald-600 text-white">🏆 Le grand défi : tout mélangé</button>
      <p className="text-xs text-slate-400">Source : {SOURCE}</p>
    </section>
  );

  const i = reponses.length, score = reponses.filter((x) => x.ok).length;
  if (i >= qs.length) return (
    <section className="space-y-4 rounded-3xl bg-sky-600 p-6 text-white shadow">
      <h2 className="text-2xl font-extrabold">{score === qs.length ? "🏆 Parfait, champion(ne) des fractions !" : score >= 7 ? `🌟 Très bien : ${score} / ${qs.length}` : `💪 ${score} / ${qs.length} : encore un essai !`}</h2>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => start(themes)} className="btn bg-white text-sky-700">🔁 Rejouer</button>
        <button onClick={() => setQs(null)} className="btn bg-white/20">🗺️ Autre défi</button>
        {[...new Set(reponses.filter((x) => !x.ok).map((x) => x.q.cours))].map((id) => <CoursLink key={id} id={id} label="📘 Revoir une leçon" />)}
      </div>
    </section>
  );

  const q = qs[i];
  const donner = (donne: string) => { if (!fb) setFb({ donne, ok: check(q, donne) }); };
  const suivant = () => {
    const next = [...reponses, { q, ok: fb!.ok }];
    if (next.length >= qs.length) for (const t of themes) {
      const des = next.filter((x) => x.q.theme === t);
      saveAttempt({ subject: "fractions", itemId: t, score: des.filter((x) => x.ok).length, max: des.length });
    }
    setReponses(next); setFb(null);
  };
  let serie = 0;
  for (let k = reponses.length - 1; k >= 0 && reponses[k].ok; k--) serie++;
  const defi = THEMES.find((t) => t.id === q.theme)!;

  return (
    <section className="space-y-4 rounded-3xl bg-white p-6 shadow">
      <p className="text-2xl" aria-label={`${score} étoiles`}>{reponses.map((x) => (x.ok ? "⭐" : "▫️")).join("")}</p>
      <p className="text-sm text-slate-500">{defi.emoji} {defi.defi} · Question {i + 1} / {qs.length}{serie >= 3 && ` · 🔥 ${serie} de suite`}</p>
      <p className="text-xl font-bold"><TexteMaths>{q.consigne}</TexteMaths></p>
      {q.visuel && <div className="flex justify-center"><FractionVisuel v={q.visuel} onPoint={q.saisie === "point" && !fb ? (k) => donner(`${k}/${(q.visuel as { den: number }).den}`) : undefined} choisi={q.saisie === "point" && fb ? Number(fb.donne.split("/")[0]) : undefined} /></div>}
      {q.saisie === "choix" ? (
        <div className="flex flex-wrap gap-2">
          {q.choix!.map((c) => <button key={c} disabled={!!fb} onClick={() => donner(c)}
            className={`btn min-w-16 text-2xl ${fb && c === q.reponse ? "bg-emerald-500 text-white" : fb && c === fb.donne ? "bg-rose-500 text-white" : "bg-slate-100"}`}>{c}</button>)}
        </div>
      ) : q.saisie !== "point" && !fb && <Saisie key={i} q={q} onValider={donner} />}
      {fb && (
        <div aria-live="polite" className={`rounded-2xl p-4 ${fb.ok ? "bg-emerald-50" : "bg-amber-50"}`}>
          <p className="text-lg font-bold">{fb.ok ? "🎉 Bravo !" : <>Presque ! La bonne réponse : <TexteMaths>{q.reponse}</TexteMaths></>}</p>
          {!fb.ok && <p className="mt-2 text-slate-700">💡 <TexteMaths>{q.aide}</TexteMaths></p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {!fb.ok && <CoursLink id={q.cours} />}
            <button onClick={suivant} autoFocus className="btn bg-sky-600 text-white">Suivant ➡️</button>
          </div>
        </div>
      )}
    </section>
  );
}
