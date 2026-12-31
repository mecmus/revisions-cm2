/**
 * Les fractions au CM2. Programme de mathématiques du cycle 3 (BO n°16 du 17 avril 2025), « Les fractions » :
 * dénominateurs ≤ 60 ; additions et soustractions avec un dénominateur égal ou multiple de l'autre.
 */
import type { Rng } from "./calcul";

export type Theme = "lire" | "droite" | "entier" | "comparer" | "calculer" | "quantite";
export const THEMES: { id: Theme; label: string; emoji: string; defi: string }[] = [
  { id: "lire", label: "Lire et représenter", emoji: "🍕", defi: "La pizzeria" },
  { id: "droite", label: "Demi-droite graduée", emoji: "🐸", defi: "Les sauts de la grenouille" },
  { id: "entier", label: "Entiers et fractions", emoji: "🍫", defi: "La chocolaterie" },
  { id: "comparer", label: "Comparer", emoji: "⚖️", defi: "La balance" },
  { id: "calculer", label: "Additionner, soustraire", emoji: "🧪", defi: "Le laboratoire" },
  { id: "quantite", label: "Fraction d'une quantité", emoji: "🏴‍☠️", defi: "Le trésor du pirate" },
];
export const SOURCE = "Programme de mathématiques du cycle 3, CM2 (BO n°16 du 17 avril 2025)";
export const coursDe = (t: Theme) => `fractions/${t}`;

export type Visuel =
  | { type: "pizza"; num: number; den: number }
  | { type: "barre"; num: number; den: number }
  | { type: "droite"; den: number; max: number; marque?: number };
export type Question = {
  theme: Theme; consigne: string; visuel?: Visuel; aide: string; cours: string; reponse: string;
  /** choix : boutons ; fraction : « a/b » ; mixte : « n + a/b » ; nombre : entier ; point : graduation à toucher. */
  saisie: "choix" | "fraction" | "mixte" | "nombre" | "point"; choix?: string[];
};

const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const pick = <T,>(r: Rng, xs: T[]) => xs[Math.floor(r() * xs.length)];
const shuffle = <T,>(r: Rng, xs: T[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

const NOMS: Record<number, [string, string]> = { 2: ["demi", "demis"], 3: ["tiers", "tiers"], 4: ["quart", "quarts"], 5: ["cinquième", "cinquièmes"], 6: ["sixième", "sixièmes"], 8: ["huitième", "huitièmes"], 10: ["dixième", "dixièmes"] };
const MOTS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];
export const enLettres = (n: number, d: number) => `${MOTS[n]} ${NOMS[d][n > 1 ? 1 : 0]}`;

type Gen = (r: Rng) => Omit<Question, "theme" | "cours">;
const GEN: Record<Theme, Gen[]> = {
  lire: [
    (r) => { const den = pick(r, [2, 3, 4, 5, 6, 8, 10]), num = int(r, 1, den - 1), type = pick(r, ["pizza", "barre"] as const);
      return { consigne: `Quelle fraction ${type === "pizza" ? "de la pizza" : "de la barre"} est coloriée ?`, visuel: { type, num, den }, saisie: "fraction", reponse: `${num}/${den}`, aide: `Compte toutes les parts égales (${den}) : c'est le dénominateur. Puis les parts coloriées : c'est le numérateur.` }; },
    (r) => { const den = pick(r, [2, 3, 4, 5, 6, 8, 10]), num = int(r, 1, den - 1);
      return { consigne: `Écris en chiffres : « ${enLettres(num, den)} »`, saisie: "fraction", reponse: `${num}/${den}`, aide: "Le premier mot donne le numérateur (en haut), le second le dénominateur (en bas)." }; },
  ],
  droite: [
    (r) => { const den = pick(r, [2, 3, 4, 5, 6, 10]), max = den > 5 ? 2 : 3, k = int(r, 1, den * max - 1);
      return { consigne: "Quelle fraction repère la grenouille ?", visuel: { type: "droite", den, max, marque: k }, saisie: "fraction", reponse: `${k}/${den}`, aide: `Entre 0 et 1, il y a ${den} sauts égaux. Compte les sauts depuis 0.` }; },
    (r) => { const den = pick(r, [2, 3, 4, 5, 6]), max = 3, k = int(r, 1, den * max - 1);
      return { consigne: `Aide la grenouille : touche le point ${k}/${den}.`, visuel: { type: "droite", den, max }, saisie: "point", reponse: `${k}/${den}`, aide: `Chaque petit saut vaut 1/${den}. Fais ${k} sauts depuis 0.` }; },
  ],
  entier: [
    (r) => { const den = pick(r, [2, 3, 4, 5, 6, 8, 10]), n = int(r, 1, 4), a = int(r, 1, den - 1);
      return { consigne: `Écris ${n * den + a}/${den} comme un entier + une fraction plus petite que 1.`, saisie: "mixte", reponse: `${n} + ${a}/${den}`, aide: `${den}/${den} = 1. Combien de fois ${den} dans ${n * den + a} ? Le reste donne la fraction.` }; },
    (r) => { const den = pick(r, [2, 3, 4, 5, 6, 8, 10]), n = int(r, 1, 5), a = int(r, 1, den - 1);
      return { consigne: `Écris ${n} + ${a}/${den} avec une seule fraction.`, saisie: "fraction", reponse: `${n * den + a}/${den}`, aide: `Une unité = ${den}/${den}, donc ${n} unités = ${n * den}/${den}. Ajoute ${a}/${den}.` }; },
    (r) => { const den = pick(r, [2, 3, 4, 5, 6, 8, 10]), n = int(r, 1, 6), a = int(r, 1, den - 1);
      return { consigne: `Entre quels entiers qui se suivent se trouve ${n * den + a}/${den} ?`, saisie: "choix", choix: [n - 1, n, n + 1].map((x) => `${x} et ${x + 1}`), reponse: `${n} et ${n + 1}`, aide: `${n * den}/${den} = ${n} et ${(n + 1) * den}/${den} = ${n + 1}.` }; },
  ],
  comparer: [
    (r) => { // même dénominateur, même numérateur, dénominateurs multiples ou comparaison à 1
      const cas = pick(r, ["den", "num", "multiple", "un"]);
      let a: number, b: number, c: number, d: number, aide: string;
      if (cas === "den") { b = d = pick(r, [5, 7, 8, 9, 12]); [a, c] = shuffle(r, Array.from({ length: b - 1 }, (_, i) => i + 1)); aide = "Même dénominateur : les parts ont la même taille, on compare les numérateurs."; }
      else if (cas === "num") { a = c = int(r, 1, 4); [b, d] = shuffle(r, [5, 6, 7, 8, 9, 10]); aide = "Même numérateur : plus on coupe en beaucoup de parts, plus chaque part est petite."; }
      else if (cas === "multiple") { b = pick(r, [2, 3, 4, 5, 6]); const k = int(r, 2, 4); d = b * k; a = int(r, 1, b - 1); c = r() < 0.25 ? a * k : int(r, 1, d - 1); aide = `Transforme ${a}/${b} : multiplie en haut et en bas par ${k}, tu obtiens ${a * k}/${d}.`; }
      else { b = pick(r, [3, 4, 5, 8]); a = pick(r, [b - 1, b, b + 1]); c = d = pick(r, [6, 7, 9]); aide = `${d}/${d} = 1. Compare chaque fraction à 1.`; }
      const signe = a * d < c * b ? "<" : a * d > c * b ? ">" : "=";
      return { consigne: `Compare : ${a}/${b} … ${c}/${d}`, saisie: "choix", choix: ["<", "=", ">"], reponse: signe, aide };
    },
  ],
  calculer: [
    (r) => { const b = pick(r, [3, 4, 5, 6, 8, 10, 12]), a = int(r, 1, b - 1), c = int(r, 1, b - 1), plus = r() < 0.5 || a === c;
      const [x, y] = plus ? [a, c] : [Math.max(a, c), Math.min(a, c)];
      return { consigne: `${x}/${b} ${plus ? "+" : "−"} ${y}/${b} = ?`, saisie: "fraction", reponse: `${plus ? x + y : x - y}/${b}`, aide: "Même dénominateur : on calcule avec les numérateurs, le dénominateur ne change pas." }; },
    (r) => { const b = pick(r, [2, 3, 4, 5, 6]), k = int(r, 2, 4), d = b * k, a = int(r, 1, b - 1), c = int(r, 1, d - 1), x = a * k, plus = r() < 0.5 || x <= c;
      return { consigne: `${a}/${b} ${plus ? "+" : "−"} ${c}/${d} = ?`, saisie: "fraction", reponse: `${plus ? x + c : x - c}/${d}`, aide: `Écris d'abord ${a}/${b} en ${d}e : multiplie en haut et en bas par ${k}, tu obtiens ${x}/${d}.` }; },
  ],
  quantite: [
    (r) => { const den = pick(r, [2, 3, 4, 5, 10]), num = int(r, 1, den - 1), part = int(r, 2, 12), n = den * part;
      const [objet, unite] = pick(r, [["pièces d'or", "pièces"], ["perles", "perles"], ["euros", "€"], ["mètres de corde", "m"]]);
      return { consigne: `Le pirate prend ${num}/${den} de ${n} ${objet}. Combien cela fait-il (en ${unite}) ?`, saisie: "nombre", reponse: String(num * part), aide: `Partage ${n} en ${den} parts égales (${n} : ${den} = ${part}), puis prends-en ${num}.` }; },
    (r) => { const den = pick(r, [3, 4, 5, 6, 8]), num = int(r, 1, den - 1), n = int(r, 2, 9);
      return { consigne: `Calcule : ${n} × ${num}/${den}`, saisie: "fraction", reponse: `${n * num}/${den}`, aide: `${n} fois ${num} parts : on multiplie le numérateur par ${n}, le dénominateur ne change pas.` }; },
  ],
};

export function makeQuestion(theme: Theme, r: Rng = Math.random): Question {
  return { ...pick(r, GEN[theme])(r), theme, cours: coursDe(theme) };
}
export function makeQuestions(n: number, themes: Theme[], r: Rng = Math.random): Question[] {
  const out: Question[] = [], seen = new Set<string>();
  for (let g = 0; out.length < n && g < n * 40; g++) {
    // on tourne sur les thèmes choisis pour les travailler tous
    const q = makeQuestion(themes[out.length % themes.length], r), k = q.consigne + JSON.stringify(q.visuel ?? "");
    if (!seen.has(k)) { seen.add(k); out.push(q); }
  }
  return shuffle(r, out);
}

const FRACTION = /^(\d+)\/([1-9]\d*)$/;
/** Une fraction égale (2/4 pour 1/2) est acceptée ; pour « entier + fraction », la partie fraction doit être < 1. */
export function check(q: Question, donne: string): boolean {
  const g = donne.replace(/\s/g, "");
  if (q.saisie === "choix") return donne === q.reponse;
  if (q.saisie === "nombre") return /^\d+$/.test(g) && Number(g) === Number(q.reponse);
  const attendu = q.reponse.replace(/\s/g, "");
  const egal = (x: string, y: string) => { const a = x.match(FRACTION), b = y.match(FRACTION); return !!a && !!b && +a[1] * +b[2] === +b[1] * +a[2]; };
  if (q.saisie === "mixte") {
    const [n, f] = g.split("+"), [m, h] = attendu.split("+"), x = f?.match(FRACTION);
    return n === m && !!x && +x[1] < +x[2] && egal(f, h);
  }
  // Un résultat nul peut s'écrire « 0 ».
  return egal(g, attendu) || (g === "0" && attendu.startsWith("0/"));
}
