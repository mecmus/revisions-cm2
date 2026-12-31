import { describe, expect, it } from "vitest";
import { getCours } from "./cours";
import { check, enLettres, makeQuestion, makeQuestions, THEMES, type Question, type Theme } from "./fractions";

const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const ALL = THEMES.map((t) => t.id) as Theme[];
/** Valeur d'une expression « 3/4 + 1/8 », « 5 × 2/3 », « 2 + 1/4 ». */
const valeur = (e: string): number => {
  const [a, op, b] = e.trim().split(" ");
  const v = (x: string) => { const [n, d] = x.split("/"); return +n / (d ? +d : 1); };
  return op === "+" ? v(a) + v(b) : op === "−" ? v(a) - v(b) : op === "×" ? v(a) * v(b) : v(a);
};

describe("fractions : recalcul indépendant des réponses", () => {
  const r = seeded(7);
  const qs: Question[] = ALL.flatMap((t) => Array.from({ length: 600 }, () => makeQuestion(t, r)));
  it("opérations, écritures et comparaisons justes", () => {
    let n = 0;
    for (const q of qs) {
      let m: RegExpMatchArray | null;
      if ((m = q.consigne.match(/^(\d+\/\d+ [+−] \d+\/\d+) = \?$/) ?? q.consigne.match(/^Calcule : (.+)$/) ?? q.consigne.match(/^Écris (\d+ \+ \d+\/\d+) avec/) ?? q.consigne.match(/^Écris (\d+\/\d+) comme/))) {
        expect(valeur(q.reponse), q.consigne).toBeCloseTo(valeur(m[1]), 9); expect(valeur(m[1])).toBeGreaterThanOrEqual(0); n++;
      }
      if ((m = q.consigne.match(/^Compare : (\S+) … (\S+)$/))) { const d = valeur(m[1]) - valeur(m[2]); expect(q.reponse, q.consigne).toBe(Math.abs(d) < 1e-9 ? "=" : d < 0 ? "<" : ">"); n++; }
      if ((m = q.consigne.match(/prend (\d+\/\d+) de (\d+)/))) { expect(Number(q.reponse)).toBeCloseTo(valeur(m[1]) * +m[2], 9); n++; }
      if ((m = q.consigne.match(/se trouve (\d+\/\d+)/))) { const [a, b] = q.reponse.split(" et ").map(Number); expect(valeur(m[1])).toBeGreaterThan(a); expect(valeur(m[1])).toBeLessThan(b); expect(q.choix).toContain(q.reponse); n++; }
    }
    expect(n).toBeGreaterThan(1500);
  });
  it("programme CM2 : dénominateurs ≤ 60", () => {
    for (const q of qs) for (const m of `${q.consigne} ${q.reponse}`.matchAll(/\/(\d+)/g)) expect(+m[1], q.consigne).toBeLessThanOrEqual(60);
  });
  it("la réponse attendue est acceptée, les points sont sur la droite dessinée", () => {
    for (const q of qs) {
      expect(check(q, q.reponse), `${q.consigne} → ${q.reponse}`).toBe(true);
      if (q.visuel?.type === "droite") { const k = +q.reponse.split("/")[0]; expect(k).toBeGreaterThan(0); expect(k).toBeLessThan(q.visuel.den * q.visuel.max); }
    }
  });
});

describe("fractions : correction", () => {
  const q = (saisie: Question["saisie"], reponse: string): Question => ({ theme: "lire", consigne: "", aide: "", cours: "", saisie, reponse });
  it("accepte une fraction égale, refuse le reste", () => {
    expect(check(q("fraction", "1/2"), " 2 / 4 ")).toBe(true);
    for (const s of ["1/3", "2/1", "0,5", "1/0", ""]) expect(check(q("fraction", "1/2"), s), s).toBe(false);
  });
  it("entier + fraction : la partie fraction doit être plus petite que 1", () => {
    expect(check(q("mixte", "2 + 1/4"), "2+2/8")).toBe(true);
    for (const s of ["9/4", "1 + 5/4", "2 + 3/4"]) expect(check(q("mixte", "2 + 1/4"), s), s).toBe(false);
  });
  it("écriture en lettres", () => { expect(enLettres(1, 4)).toBe("un quart"); expect(enLettres(2, 3)).toBe("deux tiers"); expect(enLettres(3, 2)).toBe("trois demis"); });
});

describe("fractions : séries et cours", () => {
  it("10 questions distinctes, chaque thème choisi est présent", () => {
    for (const t of ALL) expect(makeQuestions(10, [t], seeded(3)), t).toHaveLength(10);
    expect(new Set(makeQuestions(10, ALL, seeded(5)).map((x) => x.theme)).size).toBe(6);
  });
  it("chaque thème a sa fiche de cours", () => { for (const t of ALL) expect(getCours(`fractions/${t}`), t).toBeDefined(); });
});
