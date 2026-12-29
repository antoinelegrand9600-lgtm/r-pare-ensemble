# Répar'Ensemble — Guide de mise en ligne

Ce dossier contient tout ce qu'il faut pour publier ton site sur **GitHub Pages** et brancher la connexion **Google (Gmail)**, le captcha **Cloudflare Turnstile** et l'aide à la rédaction par **IA** (Cloudflare Worker).

## 1. Mettre le site sur GitHub Pages
1. Dépose **`index.html`** à la racine de ton dépôt GitHub.
2. Active **Settings > Pages > Deploy from a branch > main / (root)**.

## 2. Configurer les 3 clés dans `index.html` (optionnel)
Ouvre `index.html` et remplace ces 3 valeurs quand tu es prêt :

- **`GOOGLE_CLIENT_ID`** : crée un ID client OAuth 2.0 (type *Application Web*) sur https://console.cloud.google.com/ et autorise l'URL de ton site GitHub Pages dans *Origines JavaScript autorisées*.
- **`TURNSTILE_SITE_KEY`** : crée un widget gratuit sur https://dash.cloudflare.com/ > *Turnstile* et ajoute ton domaine GitHub Pages.
- **`AI_WORKER_URL`** : colle l'URL de ton Cloudflare Worker (ex. `https://repar-ai.ton-compte.workers.dev`).

## 3. Déployer le Cloudflare Worker (`worker.js`)
1. Dans Cloudflare > **Workers & Pages** > **Create** > **Create Worker**.
2. Colle le contenu de **`worker.js`** dans l'éditeur puis clique sur **Deploy**.
3. Dans **Settings > Variables and Secrets**, ajoute un **Secret** nommé `GEMINI_API_KEY` avec ta clé API Google AI Studio.
4. (Conseillé) Dans `worker.js`, remplace `"*"` dans `Access-Control-Allow-Origin` par l'URL exacte de ton site GitHub Pages.

## 4. Application installable (PWA) & Notifications
Le site inclut maintenant **`manifest.json`**, **`sw.js`** et **`icon.svg`** :
- Dépose bien ces 3 fichiers à côté de **`index.html`** à la racine de ton dépôt GitHub.
- Sur téléphone (Android / iPhone), ouvre ton site GitHub Pages puis choisis **« Installer l'application »** ou **« Ajouter à l'écran d'accueil »**.
- Clique sur l'icône de **cloche** en haut à droite pour activer les notifications (les notifications locales s'affichent lors d'une nouvelle réponse ou validation de solution ; le `sw.js` est déjà prêt pour recevoir des vraies notifications *push* le jour où tu brancheras une base de données type Supabase).
