# Carnet de bord de TeteBeche

## 2026-12-23, version 1 : création

1. Règles réunies à partir de sources publiques (Dnup (Space Cowboys)). Points non trouvés ou choisis : voir « Écarts » dans `README.md`.
2. Moteur `jeu.js` et trois niveaux d'ordinateur. Fort 52 % contre 2 Normal (hasard 33 %).
3. Interface `vue.js` et identité visuelle propre, sur le noyau commun aux dix jeux créés ce jour-là.
4. Mode en ligne et plateau repris de Skyjo.
5. Service worker : ne supprime que ses propres anciens caches, car tous les jeux partagent la même adresse GitHub Pages.
6. Tests passés : moteur (tous effectifs et options ; niveau Fort avec les options de base), parcours solo dans Chrome en 390 × 760, parcours en ligne à deux appareils et un plateau avec faux serveur, coupure réseau comprise.

## 2026-12-26 — 2 : plus de zoom au double appui

- Correction : un double appui zoomait l’écran sur iPhone. `touch-action: manipulation` posé sur tous les éléments, et garde sur `touchend` (le second appui est rejoué en clic).

## À faire

- Activer GitHub Pages (branche `main`, dossier racine).
- Valider sur iPhone et iPad réels, et en ligne avec le vrai service.
