# TeteBeche

Chaque carte a deux valeurs. Ce qui te revient en main revient à l'envers.

Application web (PWA) pour iPhone et iPad : se défausser de cartes réversibles. Mécanique inspirée de Dnup (Space Cowboys) ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- Les 40 paires de valeurs sont une composition maison : celle du jeu n'est pas publiée. Même nombre de cartes par joueur (8 à 5, 9 à 4, 10 à 3).
- À deux, 10 cartes chacun et deux manches gagnantes.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
