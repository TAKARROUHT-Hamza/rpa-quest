# RPA Quest

Un cours de RPA en forme de jeu vidéo pixel, du débutant à l'expert : 10 niveaux, des missions interactives et un boss final.

Site 100 % statique (HTML, CSS, JavaScript), sans dépendance ni build.

## Contenu

1. Le robot qui imite · 2. Le bon outil · 3. Les familles de robots
4. Le bon candidat · 5. Concevoir avant de coder · 6. Les briques du robot
7. Construis ton robot · 8. Quand ça casse
9. Sécurité et gouvernance · 10. Piloter et faire évoluer
Boss final, outils, 10 commandements, glossaire.

Tutos pas à pas sur de vraies captures (repères numérotés, où cliquer, pourquoi) :
- A. Ton premier flux dans Power Automate Desktop (14 étapes)
- B. Un agent IA avec validation humaine dans n8n (17 étapes)

La progression (XP, étoiles, certificat) reste dans le navigateur (localStorage).

## Voir en local

```
python -m http.server 8000
```
puis ouvrir http://localhost:8000

## Mettre en ligne avec GitHub Pages

1. Créer un dépôt sur GitHub, puis pousser ce dossier.
2. Settings → Pages → Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. Le site est publié à `https://<pseudo>.github.io/<dépôt>/`.
