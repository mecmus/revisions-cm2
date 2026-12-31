import { describe, expect, it } from "vitest";
import { getCours } from "./cours";
import {
  ambigu, CHOIX_KINDS, disponibles, FICHES, isRight, KINDS, makeQuestion, makeQuestions, QCM, QUI, REPERES, THEMES, VF, VOCAB,
  type Kind, type ThemeId,
} from "./histoire";
import { COURS } from "./cours";

const seeded = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const ALL_T = THEMES.map((t) => t.id) as ThemeId[], ALL_K = KINDS.map((k) => k.id) as Kind[];

/** Repères que le programme de CM2 (histoire, thèmes 1 à 6) demande de mémoriser : date → mot-clé du texte officiel. */
const PROGRAMME: [ThemeId, string, RegExp][] = [
  ["t1", "Mars 1792", /319 femmes/], ["t1", "Avril 1792", /Marseillaise/], ["t1", "Septembre 1792", /République/],
  ["t1", "1794", /abolition de l'esclavage/], ["t1", "1802", /Rétablissement de l'esclavage/], ["t1", "2 décembre 1804", /Sacre/],
  ["t2", "1848", /suffrage universel masculin/i], ["t2", "1881-1882", /Ferry/], ["t2", "9 décembre 1905", /Séparation des Églises/],
  ["t3", "Début du XIXe siècle", /locomotive/], ["t3", "1885", /rage/], ["t3", "Seconde moitié du XIXe siècle", /grève/],
  ["t4", "1914-1918", /Première Guerre/], ["t4", "1916", /Verdun/], ["t4", "11 novembre 1918", /Armistice/],
  ["t5", "1939-1945", /Seconde Guerre/], ["t5", "18 juin 1940", /de Gaulle/], ["t5", "1942", /Vél/], ["t5", "6 juin 1944", /Débarquement/], ["t5", "8 mai 1945", /capitulation/i],
  ["t6", "1944", /vote des femmes/], ["t6", "1957", /Rome/], ["t6", "1958", /Ve République/], ["t6", "1965", /femmes mariées/], ["t6", "2000", /euro/],
];

describe("histoire : conformité au programme de CM2", () => {
  it("les 6 thèmes officiels sont présents, dans l'ordre", () => expect(ALL_T).toEqual(["t1", "t2", "t3", "t4", "t5", "t6"]));
  it("tous les repères officiels sont présents, avec la bonne date et le bon thème", () => {
    for (const [t, date, re] of PROGRAMME) {
      const r = REPERES.find((x) => x.date === date && x.theme === t);
      expect(r, `${t} ${date}`).toBeDefined();
      expect(r!.texte, `${t} ${date}`).toMatch(re);
      expect(r!.officiel, `${t} ${date}`).toBe(true);
    }
  });
  it("les repères marqués « officiel » sont exactement ceux du programme (ou leurs précisions de 1789)", () => {
    const officiels = REPERES.filter((r) => r.officiel).map((r) => `${r.theme}|${r.date}`);
    const attendus = [...PROGRAMME.map(([t, d]) => `${t}|${d}`), ...["Printemps 1789", "14 juillet 1789", "4 août 1789", "26 août 1789", "5-6 octobre 1789"].map((d) => `t1|${d}`)];
    expect(officiels.sort()).toEqual(attendus.sort());
  });
  it("Républiques et Empire : fiches dédiées présentes", () => {
    for (const id of ["histoire/republique-1792", "histoire/bonaparte-empereur", "histoire/reformes-napoleon", "histoire/iie-republique", "histoire/iiie-republique", "histoire/regimes"]) expect(getCours(id), id).toBeDefined();
  });
  it("les mots-clés officiels du programme ont une définition", () => {
    const mots = VOCAB.map((v) => v.mot.toLowerCase());
    for (const m of ["code civil", "empereur", "empire", "esclavage", "liberté de la presse", "lycée", "préfet", // T1
      "abolition de l'esclavage", "colonisation", "démocratie", "laïcité", "république", "suffrage universel masculin", // T2
      "atelier", "bourgeois", "grève", "industrialisation", "mine", "ouvrier", "syndicat", "urbanisation", "usine", "vaccin", // T3
      "armistice", "guerre de mouvement", "guerre de position", "poilus", // T4
      "antisémitisme", "collaboration", "nazisme", "régime de vichy", "résistance", // T5
      "innovation", "loisir", "sécurité sociale", "société de consommation", "traité"]) // T6
      expect(mots, m).toContain(m);
  });
});

describe("histoire : intégrité des données", () => {
  it("ids de repères et dates uniques, ordre cohérent", () => {
    expect(new Set(REPERES.map((r) => r.id)).size).toBe(REPERES.length);
    expect(new Set(REPERES.map((r) => r.date)).size).toBe(REPERES.length);
  });
  it("chaque QCM / Qui suis-je a 4 choix distincts avec la bonne réponse", () => {
    for (const q of QCM) { expect(new Set([q.bonne, ...q.faux]).size, q.q).toBe(4); }
    for (const q of QUI) { expect(new Set([q.reponse, ...q.faux]).size, q.reponse).toBe(4); expect(q.indices).toHaveLength(3); }
  });
  it("énoncés uniques (pas de doublon dans la banque)", () => {
    expect(new Set(QCM.map((q) => q.q)).size).toBe(QCM.length);
    expect(new Set(VF.map((q) => q.a)).size).toBe(VF.length);
    expect(new Set(VOCAB.map((q) => q.mot)).size).toBe(VOCAB.length);
  });
  it("chaque question renvoie vers une fiche existante du bon thème", () => {
    for (const q of [...QCM, ...VF, ...QUI, ...VOCAB]) {
      expect(getCours(q.cours), q.cours).toBeDefined();
      expect(FICHES[q.theme], `${q.cours} ∉ ${q.theme}`).toContain(q.cours);
    }
  });
  it("toutes les fiches d'histoire sont rattachées à un thème (une seule fois)", () => {
    const toutes = Object.values(FICHES).flat();
    expect(new Set(toutes).size).toBe(toutes.length);
    expect(COURS.filter((c) => c.matiere === "Histoire").map((c) => c.id).sort()).toEqual([...toutes].sort());
  });
  it("chaque thème a au moins 10 questions « choix » et de quoi faire une frise", () => {
    for (const t of ALL_T) {
      expect(QCM.filter((q) => q.theme === t).length + VF.filter((q) => q.theme === t).length, t).toBeGreaterThanOrEqual(10);
      expect(new Set(REPERES.filter((r) => r.theme === t && r.frise).map((r) => Math.floor(r.ordre))).size, t).toBeGreaterThanOrEqual(4);
    }
  });
  it("les fiches d'histoire sont complètes et citent le programme", () => {
    for (const c of COURS.filter((x) => x.matiere === "Histoire")) {
      expect(c.points.length, c.id).toBeGreaterThanOrEqual(4);
      expect(c.pieges.length, c.id).toBeGreaterThan(0);
      expect(c.source, c.id).toMatch(/Programme d'histoire-géographie du cycle 3/);
    }
  });
});

describe("histoire : génération des exercices", () => {
  it("chaque type, pour chaque thème, produit des questions cohérentes (2000 tirages)", () => {
    const r = seeded(5);
    for (const t of ALL_T) for (const k of ALL_K) {
      for (let i = 0; i < 200; i++) {
        const q = makeQuestion(k, [t], r);
        expect(q, `${t}/${k}`).not.toBeNull();
        if (q!.type === "choix") {
          expect(new Set(q!.choix).size, q!.consigne).toBe(q!.choix.length);
          expect(q!.choix).toContain(q!.bonne);
          expect(isRight(q!, q!.bonne)).toBe(true);
          expect(isRight(q!, q!.choix.find((c) => c !== q!.bonne)!)).toBe(false);
        } else {
          expect(q!.items).toHaveLength(4);
          expect(isRight(q!, q!.solution)).toBe(true);
          expect(isRight(q!, [...q!.solution].reverse())).toBe(false);
        }
      }
    }
  });
  it("la frise est toujours dans l'ordre chronologique de la source de données", () => {
    const r = seeded(9);
    for (let i = 0; i < 500; i++) {
      const q = makeQuestion("frise", ALL_T, r)!;
      if (q.type !== "ordre") throw new Error("type");
      const ordres = q.solution.map((id) => REPERES.find((x) => x.id === id)!.ordre);
      expect([...ordres].sort((a, b) => a - b)).toEqual(ordres);
      expect(new Set(ordres.map(Math.floor)).size).toBe(4);
    }
  });
  it("makeQuestions renvoie 10 questions sans doublon", () => {
    for (const t of ALL_T) {
      const qs = makeQuestions(10, [t], ALL_K, seeded(2));
      expect(qs, t).toHaveLength(10);
      expect(new Set(qs.map((q) => q.id)).size).toBe(10);
    }
    expect(makeQuestions(10, ALL_T, CHOIX_KINDS, seeded(3))).toHaveLength(10);
  });
  it("chaque repère renvoie à une fiche de son thème", () => {
    for (const x of REPERES) expect(FICHES[x.theme], x.id).toContain(x.cours);
  });
  it("dates : une seule réponse juste (jamais une période et une date qui se chevauchent)", () => {
    const r = seeded(12);
    for (let i = 0; i < 3000; i++) {
      const q = makeQuestion("date", ALL_T, r)!;
      if (q.type !== "choix") throw new Error("type");
      const x = REPERES.find((y) => `date:${y.id}` === q.id)!;
      if (x.periode) expect(q.consigne).toBe("À quelle date ?");
      for (const c of q.choix.filter((c) => c !== q.bonne)) expect(ambigu(x, REPERES.find((y) => y.date === c || y.texte === c)!), `${q.enonce} / ${c}`).toBe(false);
    }
  });
  it("une frise ne porte que sur un seul thème, celui enregistré", () => {
    const r = seeded(4);
    for (let i = 0; i < 500; i++) {
      const q = makeQuestion("frise", ALL_T, r)!;
      if (q.type !== "ordre") throw new Error("type");
      for (const id of q.solution) expect(REPERES.find((x) => x.id === id)!.theme).toBe(q.theme);
      expect(q.fiches.length).toBeGreaterThan(0);
    }
  });
  it("le nombre de questions annoncé est toujours tenu", () => {
    for (const t of ALL_T) for (const k of ALL_K) for (let s = 1; s < 6; s++)
      expect(makeQuestions(10, [t], [k], seeded(s)).length, `${t}/${k}`).toBe(disponibles(10, [t], [k]));
    expect(disponibles(10, ALL_T, ALL_K)).toBe(10);
    for (let s = 1; s < 30; s++) expect(makeQuestions(10, ["t5", "t6"], ["qui"], seeded(s))).toHaveLength(disponibles(10, ["t5", "t6"], ["qui"]));
  });
});
