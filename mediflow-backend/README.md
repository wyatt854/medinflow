# MediFlow — Backend API

API Node.js/Express-style (fonctions serverless Vercel) qui connecte MediFlow à ta base MySQL.

## 🔴 AVANT TOUT : sécuriser ton serveur MySQL

Ton serveur `128.79.86.198:20000` était en root sans mot de passe. **Ne déploie rien tant que ce n'est pas corrigé** :

1. Connecte-toi au serveur et fixe un mot de passe root fort :
   ```sql
   ALTER USER 'root'@'%' IDENTIFIED BY 'un-mot-de-passe-tres-solide';
   FLUSH PRIVILEGES;
   ```
2. Idéalement, crée un utilisateur dédié à MediFlow plutôt que d'utiliser root :
   ```sql
   CREATE USER 'mediflow_app'@'%' IDENTIFIED BY 'autre-mot-de-passe-solide';
   GRANT ALL PRIVILEGES ON mediflow.* TO 'mediflow_app'@'%';
   FLUSH PRIVILEGES;
   ```
3. Restreins l'accès réseau au port 20000 si possible (firewall / IP autorisées = celles de Vercel uniquement si ton hébergeur le permet).

## 📍 L'ENDROIT UNIQUE À MODIFIER

Tout se configure dans **un seul fichier** : `.env`

```bash
cp .env.example .env
```

Puis ouvre `.env` et remplis avec TES identifiants (le `.env.example` fourni ne contient que des placeholders génériques, à toi de les remplacer) :

```
DB_HOST=ton-hote-mysql
DB_PORT=3306                  <- ou le port de ton hébergeur si différent
DB_USER=mediflow_app          <- ou root si tu n'as pas créé d'utilisateur dédié
DB_PASSWORD=ton-mot-de-passe
DB_NAME=mediflow
JWT_SECRET=une-valeur-aleatoire-longue   <- génère-la avec: openssl rand -hex 32
```

Aucun autre fichier du projet ne contient d'identifiant en dur — tout passe par ces variables.

## 🗄️ Créer les tables

Exécute une fois le script `scripts/schema.sql` sur ton serveur MySQL (via phpMyAdmin, Adminer, ou en ligne de commande) :

```bash
mysql -h 128.79.86.198 -P 20000 -u root -p < scripts/schema.sql
```

## 🚀 Déployer sur Vercel

1. Pousse ce dossier sur un repo GitHub
2. Sur [vercel.com](https://vercel.com) → "New Project" → importe le repo
3. Dans **Project Settings > Environment Variables**, ajoute exactement les mêmes clés que ton `.env` (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET)
4. Déploie — Vercel te donne une URL du type `https://mediflow-backend.vercel.app`

## 🔌 Connecter le frontend

Dans `mediflow.html`, il y a une constante `API_BASE_URL` tout en haut du `<script>`. Remplace-la par l'URL Vercel obtenue à l'étape précédente. C'est le seul changement à faire côté frontend.

## Routes disponibles

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/auth/signup` | Créer un compte cabinet |
| POST | `/api/auth/login` | Se connecter |
| GET/POST | `/api/patients` | Lister / créer un patient |
| PUT/DELETE | `/api/patients/:id` | Modifier / supprimer un patient |
| GET/POST | `/api/appointments` | Lister / créer un RDV |
| PUT/DELETE | `/api/appointments/:id` | Modifier / supprimer un RDV |
| GET/POST | `/api/consultations` | Lister / créer une consultation |
| PUT/DELETE | `/api/consultations/:id` | Modifier / supprimer une consultation |

Toutes les routes sauf `/auth/*` nécessitent un header :
```
Authorization: Bearer <token reçu au login>
```
