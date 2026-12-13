/**
 * Histoire CM2 : de la République à l'Empire, IIe et IIIe Républiques, âge industriel, guerres mondiales, France depuis 1945.
 * Programme : histoire-géographie du cycle 3, CM2, thèmes 1 à 6 (education.gouv.fr, annexe 4).
 * Contenu dans src/content/histoire.json ; les exercices sont tirés de ces données (aucune date inventée).
 */
import data from "../content/histoire.json";
import type { Rng } from "./calcul";

export type ThemeId = "t1" | "t2" | "t3" | "t4" | "t5" | "t6";
export type Kind = "qcm" | "vf" | "qui" | "date" | "vocab" | "frise";
export type Theme = { id: ThemeId; titre: string; court: string; emoji: string; periode: string; question: string; cours: string };
export type Repere = { id: string; theme: ThemeId; date: string; ordre: number; texte: string; officiel: boolean; frise: boolean };

export const THEMES = data.themes as Theme[];
export const REPERES = data.reperes as Repere[];
export const KINDS: { id: Kind; label: string }[] = [
  { id: "qcm", label: "🎯 QCM" }, { id: "vf", label: "✅ Vrai ou faux" }, { id: "qui", label: "🕵️ Qui suis-je ?" },
  { id: "date", label: "📅 Dates" }, { id: "vocab", label: "📖 Vocabulaire" }, { id: "frise", label: "🕰️ Remets dans l'ordre" },
];
export const SOURCE = "Programme d'histoire-géographie du cycle 3, CM2 (education.gouv.fr, annexe 4) — repères officiels cités tels quels";
export const theme = (id: string) => THEMES.find((t) => t.id === id);

/** Fiches de cours de chaque thème (ids dans cours.json). */
export const FICHES: Record<ThemeId, string[]> = {
  t1: ["republique-1792", "citoyens-citoyennes", "esclavage-abolition", "bonaparte-empereur", "reformes-napoleon"].map((x) => `histoire/${x}`),
  t2: ["regimes", "iie-republique", "iiie-republique", "symboles-republique", "ecole-jules-ferry", "laicite-1905", "colonisation"].map((x) => `histoire/${x}`),
  t3: ["progres-techniques", "ouvriers-bourgeois"].map((x) => `histoire/${x}`),
  t4: ["guerre-14-18-front", "guerre-14-18-arriere"].map((x) => `histoire/${x}`),
  t5: ["defaite-occupation", "resistance-liberation", "vichy-shoah"].map((x) => `histoire/${x}`),
  t6: ["societe-1945", "construction-europeenne"].map((x) => `histoire/${x}`),
};

type QcmD = { theme: ThemeId; cours: string; q: string; bonne: string; faux: string[]; expl: string };
type VfD = { theme: ThemeId; cours: string; a: string; vrai: boolean; expl: string };
type QuiD = { theme: ThemeId; cours: string; indices: string[]; reponse: string; faux: string[] };
type VocD = { theme: ThemeId; cours: string; mot: string; definition: string };
export const QCM = data.qcm as QcmD[];
export const VF = data.vf as VfD[];
export const QUI = data.qui as QuiD[];
export const VOCAB = data.vocab as VocD[];

export type Choix = { type: "choix"; kind: Kind; theme: ThemeId; id: string; consigne: string; enonce?: string; indices?: string[]; choix: string[]; bonne: string; expl: string; cours: string };
export type Ordre = { type: "ordre"; kind: "frise"; theme: ThemeId; id: string; consigne: string; items: { id: string; texte: string }[]; solution: string[]; expl: string; cours: string };
export type Question = Choix | Ordre;

const pick = <T,>(r: Rng, xs: T[]) => xs[Math.floor(r() * xs.length)];
const shuffle = <T,>(r: Rng, xs: T[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const themeCours = (t: ThemeId) => theme(t)!.cours;
/** `n` éléments de `pool` différents de `bonne`, en privilégiant ceux de `prefer`. */
const distract = (r: Rng, bonne: string, prefer: string[], pool: string[], n = 3) => {
  const ok = (x: string) => x !== bonne;
  const a = shuffle(r, [...new Set(prefer.filter(ok))]);
  const b = shuffle(r, [...new Set(pool.filter(ok))]).filter((x) => !a.includes(x));
  return [...a, ...b].slice(0, n);
};

const gen: Record<Kind, (themes: ThemeId[], r: Rng, skip: Set<string>) => Question | null> = {
  qcm(themes, r, skip) {
    const pool = QCM.filter((x) => themes.includes(x.theme) && !skip.has(`qcm:${x.q}`));
    if (!pool.length) return null;
    const x = pick(r, pool);
    return { type: "choix", kind: "qcm", theme: x.theme, id: `qcm:${x.q}`, consigne: x.q, choix: shuffle(r, [x.bonne, ...x.faux]), bonne: x.bonne, expl: x.expl, cours: x.cours };
  },
  vf(themes, r, skip) {
    const pool = VF.filter((x) => themes.includes(x.theme) && !skip.has(`vf:${x.a}`));
    if (!pool.length) return null;
    const x = pick(r, pool);
    return { type: "choix", kind: "vf", theme: x.theme, id: `vf:${x.a}`, consigne: "Vrai ou faux ?", enonce: x.a, choix: ["Vrai", "Faux"], bonne: x.vrai ? "Vrai" : "Faux", expl: x.expl, cours: x.cours };
  },
  qui(themes, r, skip) {
    const pool = QUI.filter((x) => themes.includes(x.theme) && !skip.has(`qui:${x.reponse}:${x.indices[0]}`));
    if (!pool.length) return null;
    const x = pick(r, pool);
    return { type: "choix", kind: "qui", theme: x.theme, id: `qui:${x.reponse}:${x.indices[0]}`, consigne: "Qui suis-je ? (ou qu'est-ce que je suis ?)", indices: x.indices, choix: shuffle(r, [x.reponse, ...x.faux]), bonne: x.reponse, expl: `C'était : ${x.reponse}.`, cours: x.cours };
  },
  date(themes, r, skip) {
    const pool = REPERES.filter((x) => themes.includes(x.theme) && !skip.has(`date:${x.id}`));
    if (!pool.length) return null;
    const x = pick(r, pool), same = REPERES.filter((y) => y.theme === x.theme);
    const expl = `${x.date} : ${x.texte}.`;
    if (r() < 0.5) {
      const ds = distract(r, x.date, same.map((y) => y.date), REPERES.map((y) => y.date));
      return { type: "choix", kind: "date", theme: x.theme, id: `date:${x.id}`, consigne: "À quelle date ?", enonce: x.texte, choix: shuffle(r, [x.date, ...ds]), bonne: x.date, expl, cours: themeCours(x.theme) };
    }
    const ts = distract(r, x.texte, same.map((y) => y.texte), REPERES.map((y) => y.texte));
    return { type: "choix", kind: "date", theme: x.theme, id: `date:${x.id}`, consigne: "Que s'est-il passé à cette date ?", enonce: x.date, choix: shuffle(r, [x.texte, ...ts]), bonne: x.texte, expl, cours: themeCours(x.theme) };
  },
  vocab(themes, r, skip) {
    const pool = VOCAB.filter((x) => themes.includes(x.theme) && !skip.has(`vocab:${x.mot}`));
    if (!pool.length) return null;
    const x = pick(r, pool), same = VOCAB.filter((y) => y.theme === x.theme && y.mot !== x.mot);
    if (r() < 0.5) {
      const ms = distract(r, x.mot, same.map((y) => y.mot), VOCAB.map((y) => y.mot));
      return { type: "choix", kind: "vocab", theme: x.theme, id: `vocab:${x.mot}`, consigne: "Quel est le mot qui correspond à cette définition ?", enonce: x.definition, choix: shuffle(r, [x.mot, ...ms]), bonne: x.mot, expl: `${x.mot} : ${x.definition}`, cours: x.cours };
    }
    const ds = distract(r, x.definition, same.map((y) => y.definition), VOCAB.map((y) => y.definition));
    return { type: "choix", kind: "vocab", theme: x.theme, id: `vocab:${x.mot}`, consigne: `Que signifie « ${x.mot} » ?`, choix: shuffle(r, [x.definition, ...ds]), bonne: x.definition, expl: `${x.mot} : ${x.definition}`, cours: x.cours };
  },
  frise(themes, r, skip) {
    const pool = REPERES.filter((x) => themes.includes(x.theme) && x.frise);
    const picked: Repere[] = [];
    for (const x of shuffle(r, pool)) if (!picked.some((y) => Math.floor(y.ordre) === Math.floor(x.ordre))) picked.push(x);
    if (picked.length < 4) return null;
    const four = picked.slice(0, 4), sorted = [...four].sort((a, b) => a.ordre - b.ordre);
    const id = `frise:${sorted.map((x) => x.id).join(",")}`;
    if (skip.has(id)) return null;
    return { type: "ordre", kind: "frise", theme: sorted[0].theme, id, consigne: "Touche les événements du plus ancien au plus récent.", items: shuffle(r, four).map((x) => ({ id: x.id, texte: x.texte })),
      solution: sorted.map((x) => x.id), expl: sorted.map((x) => `${x.date} : ${x.texte}`).join(" → "), cours: themeCours(sorted[0].theme) };
  },
};

export const CHOIX_KINDS: Kind[] = ["qcm", "vf", "qui", "date", "vocab"];

export function makeQuestion(kind: Kind, themes: ThemeId[], r: Rng = Math.random, skip: Set<string> = new Set()): Question | null {
  return gen[kind](themes, r, skip);
}

export function makeQuestions(n: number, themes: ThemeId[], kinds: Kind[], r: Rng = Math.random): Question[] {
  const out: Question[] = [], seen = new Set<string>();
  for (let g = 0; out.length < n && g < n * 40; g++) {
    const q = makeQuestion(pick(r, kinds), themes, r, seen);
    if (q && !seen.has(q.id)) { seen.add(q.id); out.push(q); }
  }
  return out;
}

export const isRight = (q: Question, given: string | string[]) =>
  q.type === "choix" ? given === q.bonne : Array.isArray(given) && given.join("|") === q.solution.join("|");
