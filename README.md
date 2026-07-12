# DevSecOps Streak Tracker

Petite application React permettant de suivre des objectifs quotidiens, hebdomadaires et mensuels.

## Fonctionnement du stockage

Les données sont sauvegardées dans le `localStorage` du navigateur. Elles restent donc disponibles après fermeture de la page, mais elles ne sont pas synchronisées entre plusieurs navigateurs, appareils ou profils.

## Prérequis

- Node.js LTS
- npm
- Git
- Un compte GitHub

## Lancer le projet en local

```bash
npm install
npm run dev
```

Ouvrir ensuite l'adresse affichée dans le terminal, généralement `http://localhost:5173`.

## Vérifier la version de production

```bash
npm run build
npm run preview
```

Le dossier de production généré est `dist/`.

## Créer le dépôt GitHub et pousser le code

Créer d'abord un dépôt GitHub vide, par exemple `devsecops-streak-tracker`, sans README ni `.gitignore`, puis exécuter :

```bash
git init
git add .
git commit -m "feat: initialize DevSecOps streak tracker"
git branch -M main
git remote add origin https://github.com/VOTRE_USERNAME/devsecops-streak-tracker.git
git push -u origin main
```

Remplacer `VOTRE_USERNAME` par votre nom d'utilisateur GitHub et adapter le nom du dépôt si nécessaire.

## Activer GitHub Pages

1. Ouvrir le dépôt sur GitHub.
2. Aller dans **Settings → Pages**.
3. Dans **Build and deployment**, choisir **GitHub Actions** comme source.
4. Ouvrir l'onglet **Actions** et attendre la réussite du workflow **Deploy to GitHub Pages**.
5. L'URL de l'application apparaît dans le job de déploiement et dans **Settings → Pages**.

Chaque nouveau `git push` sur la branche `main` redéploie automatiquement l'application.

## Commandes utiles après une modification

```bash
git add .
git commit -m "feat: describe the change"
git push
```
