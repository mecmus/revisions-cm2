# 📚 Révisions CM2

Application web (PWA) de révision pour élèves de CM2 : dictées avec correction, conjugaison, grammaire, orthographe, calcul, géométrie, anglais, histoire (Républiques et Empires, frise, quiz).
Utilisable sur PC, Mac, tablette et smartphone, installable sur l'écran d'accueil.

- **Stack** : Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Vitest
- **Dictées** : voix neuronale [Piper](https://github.com/rhasspy/piper) `fr_FR-siwis-medium` (dataset SIWIS, CC-BY 4.0) pré-générée en MP3, repli sur la synthèse du navigateur ; correction phrase par phrase ou complète ; lecteur intelligent qui suit l'écriture et relit en cas de blocage
- **Progression** : stockée localement dans le navigateur (aucun compte, aucune donnée personnelle collectée)
- **Hébergement** : image `ghcr.io/mecmus/revisions-cm2`, déployée sur Kubernetes → https://cm2.mous.ovh

## Développement
```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

## Fractions
Programme de mathématiques du cycle 3, CM2 (BO n°16 du 17 avril 2025). Page `/fractions` : 6 défis (pizza, demi-droite graduée, entiers, comparaison, additions et soustractions, fraction d'une quantité).
Questions générées par `src/lib/fractions.ts`, recalculées dans les tests.

## Histoire
Programme d'histoire du cycle 3, CM2 (thèmes 1 à 6, education.gouv.fr annexe 4), accent sur la République et l'Empire (1792-1815) et la IIe/IIIe République.
Contenu : `src/content/histoire.json` (repères, QCM, vrai/faux, « Qui suis-je ? », vocabulaire) et fiches `histoire/*` dans `src/content/cours.json`.
`src/lib/histoire.test.ts` vérifie que **tous les repères officiels** du programme sont présents et que chaque question renvoie à une fiche.

## Audio des dictées
Après ajout/modification d'un texte dans `src/content/dictees.json` :
```bash
uv run --with piper-tts==1.8.0 scripts/generate_audio.py   # ffmpeg requis
```

## Docker
```bash
docker build -t revisions-cm2 .
docker run -p 3000:3000 revisions-cm2
```

Voir [CONTRIBUTING.md](CONTRIBUTING.md) pour le workflow Gitflow / agile.

## Licence
Code : MIT. Textes de dictées : domaine public (source indiquée pour chaque texte).
