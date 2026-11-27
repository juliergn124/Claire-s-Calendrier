# 24 nuits, 24 chansons — mode d'emploi

## Mettre le site en ligne (GitHub Pages)
1. Dans ton dépôt GitHub, clique sur **Add file → Upload files** et dépose les 4 fichiers : `index.html`, `style.css`, `app.js`, `answers.js` (à la racine du dépôt, pas dans un sous-dossier).
2. Va dans **Settings → Pages**. Dans « Branch », choisis `main` et `/ (root)`, puis clique sur **Save**.
3. Attends 1 à 2 minutes. Le lien du site apparaît en haut de la page (du type `https://ton-pseudo.github.io/nom-du-depot/`).

## Tester avant de l'envoyer à Claire
Ajoute `?test=1` à la fin du lien, par exemple `https://ton-pseudo.github.io/nom-du-depot/?test=1`

- Les 24 cases sont ouvertes, même avant décembre.
- Une barre dorée en haut permet de **remplir les jours 1 à 23 au hasard**, de **voir le final**, de **tout effacer** et de **quitter le test**.
- La progression du mode test est séparée de celle de Claire, tu ne gâches donc rien.
- Pense bien à cliquer sur **Quitter le test** à la fin (ou à ouvrir le lien avec `?test=0`).

Envoie ensuite à Claire le lien **sans** `?test=1`.

## À savoir
- **Ouverture des cases** : la case N s'ouvre le N décembre 2026 à minuit (heure du téléphone). Les jours ratés restent jouables plus tard.
- **Les points** sont gardés dans le navigateur de Claire. Si elle change de téléphone ou de navigateur, ou si elle vide ses données de navigation, son score repart à zéro. Elle doit donc toujours jouer au même endroit.
- **La musique** passe par Spotify (extraits de 30 s en boucle si elle n'est pas connectée), dans un lecteur caché. Teste sur son type de téléphone, surtout si c'est un iPhone. Si la musique ne démarre pas, le lien « La musique ne se lance pas ? » affiche un petit lecteur Spotify dont le titre est masqué.
- **Les réponses** sont dans `answers.js`. Claire pourrait les voir en fouillant dans le code du site… mais elle ne le fera pas 😉
- **Pour modifier une question**, une réponse ou le message final, tout se trouve dans `answers.js`.
