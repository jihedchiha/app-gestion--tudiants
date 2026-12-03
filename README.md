# Gestion des Étudiants — Mini-projet Cloud Computing

Application web complète de gestion des étudiants réalisée avec **Node.js**, **Express**, **EJS** et **PostgreSQL**, prête à être déployée sur **Render**.

## Fonctionnalités

### Fonctionnalités principales
- **Ajouter un étudiant** : formulaire complet avec validation côté serveur (champs obligatoires, format d'email valide, filière et niveau autorisés) et message d'erreur explicite si le numéro d'étudiant existe déjà.
- **Lister les étudiants** : affichage clair et responsive dans un tableau Bootstrap.
- **Modifier un étudiant** : formulaire pré-rempli permettant de mettre à jour les informations (le numéro d'étudiant reste non modifiable).
- **Supprimer un étudiant** : suppression sécurisée avec fenêtre modale de confirmation.
- **Page Statistiques** : nombre total d'étudiants, répartition par filière et par niveau sous forme de tableaux récapitulatifs et de graphiques interactifs **Chart.js** (anneau et barres).

### Fonctionnalités bonus
- **Recherche et filtrage** : recherche par numéro, nom ou prénom et filtrage combiné par filière et par niveau.
- **Authentification administrateur** : page de connexion, protection de toutes les routes via `express-session`, identifiants lus depuis les variables d'environnement (`ADMIN_USER` et `ADMIN_PASSWORD`), et bouton de déconnexion.
- **Export CSV** : téléchargement de la liste des étudiants (en tenant compte des filtres actifs) au format CSV encodé en UTF-8 avec BOM pour Excel.
- **Messages flash** : notifications de succès, d'avertissement ou d'erreur affichées après chaque action.

---

## Technologies utilisées

- **Backend** : Node.js, Express (`express`, `express-session`, `dotenv`)
- **Moteur de vues** : EJS (rendu côté serveur)
- **Base de données** : PostgreSQL (`pg`) avec création automatique de la table `etudiants` au démarrage
- **Interface & graphiques** : Bootstrap 5.3, Bootstrap Icons et Chart.js via CDN
- **Déploiement** : Render (`render.yaml` Blueprint inclus)

---

## Structure du projet

```text
app-gestion-étudiants/
├── middleware/
│   └── auth.js              # Gestion des sessions, flash et protection des routes
├── public/
│   └── css/
│       └── style.css        # Styles personnalisés
├── routes/
│   ├── auth.js              # Connexion / déconnexion administrateur
│   ├── etudiants.js         # CRUD étudiants, recherche, filtres et export CSV
│   └── stats.js             # Calcul et affichage des statistiques
├── utils/
│   └── constants.js         # Filières, niveaux, validation et helper flash
├── views/
│   ├── partials/
│   │   ├── header.ejs       # En-tête HTML, barre de navigation et messages flash
│   │   ├── footer.ejs       # Pied de page et scripts Bootstrap
│   │   └── etudiant-fields.ejs # Champs partagés pour l'ajout et la modification
│   ├── 404.ejs
│   ├── ajouter.ejs
│   ├── error.ejs
│   ├── index.ejs
│   ├── login.ejs
│   ├── modifier.ejs
│   └── stats.ejs
├── .env.example             # Modèle des variables d'environnement
├── .gitignore
├── db.js                    # Pool PostgreSQL (SSL auto en production) et initDb()
├── package.json
├── render.yaml              # Infrastructure-as-Code Render (Web Service + PostgreSQL)
├── seed.js                  # Script d'insertion de 15 étudiants fictifs
└── server.js                # Point d'entrée Express
```

---

## Lancer le projet en local

### 1. Prérequis : PostgreSQL (local ou Docker)

**Option A — Avec Docker (recommandé pour démarrer vite) :**
```bash
docker run --name pg-etudiants \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=gestion_etudiants \
  -p 5432:5432 \
  -d postgres:16
```

**Option B — Avec PostgreSQL installé localement :**
Créez une base de données nommée `gestion_etudiants` via `psql` ou pgAdmin :
```sql
CREATE DATABASE gestion_etudiants;
```

### 2. Installation et configuration

```bash
# 1. Installer les dépendances
npm install

# 2. Créer le fichier .env à partir du modèle
cp .env.example .env
```

Modifiez `.env` avec vos propres valeurs :
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gestion_etudiants
SESSION_SECRET=une_chaine_secrete_aleatoire_et_longue
ADMIN_USER=admin
ADMIN_PASSWORD=votre_mot_de_passe_admin
```

### 3. Peupler la base et démarrer le serveur

```bash
# Insérer les 15 étudiants de test (données fictives en @exemple.com)
npm run seed

# Lancer l'application en production locale
npm start

# Ou en mode développement avec rechargement automatique (nodemon)
npm run dev
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000) dans votre navigateur et connectez-vous avec `ADMIN_USER` et `ADMIN_PASSWORD`.

---

## Déploiement sur Render

### Méthode rapide (Blueprint `render.yaml`)
1. Poussez ce dépôt sur **GitHub**.
2. Sur [Render](https://dashboard.render.com/), cliquez sur **New + > Blueprint**.
3. Sélectionnez votre dépôt GitHub : Render détecte `render.yaml` et crée automatiquement la base PostgreSQL gratuite et le Web Service Node.js, tout en reliant `DATABASE_URL` et en générant `SESSION_SECRET`.
4. Renseignez les variables `ADMIN_USER` et `ADMIN_PASSWORD` lorsqu'elles vous sont demandées.

### Méthode manuelle étape par étape
1. **Pousser le code sur GitHub** (`git init`, `git add .`, `git commit`, `git push`). Vérifiez que `.env` et `node_modules/` ne sont pas suivis (grâce à `.gitignore`).
2. **Créer la base PostgreSQL** sur Render :
   - **New + > PostgreSQL** (plan **Free**).
   - Une fois créée, copiez l'**Internal Database URL** (pour le Web Service) et l'**External Database URL** (si vous lancez le seed depuis votre machine).
3. **Créer le Web Service** sur Render :
   - **New + > Web Service**, connectez votre dépôt GitHub.
   - **Runtime** : `Node`
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
   - **Plan** : `Free`
4. **Configurer les variables d'environnement** dans l'onglet **Environment** du Web Service :
   - `NODE_ENV` = `production` *(active le SSL PostgreSQL et les cookies sécurisés)*
   - `DATABASE_URL` = *(l'Internal Database URL de votre base Render)*
   - `SESSION_SECRET` = *(une clé secrète générée aléatoirement)*
   - `ADMIN_USER` = *(votre identifiant administrateur)*
   - `ADMIN_PASSWORD` = *(votre mot de passe administrateur)*
5. **Lancer le script de seed** :
   - Soit depuis le **Shell** du Web Service Render (si disponible sur votre plan) avec `npm run seed`,
   - Soit depuis votre poste local en passant l'**External Database URL** :
     ```bash
     NODE_ENV=production DATABASE_URL="postgres://..." npm run seed
     ```

---

## Pourquoi utiliser PostgreSQL plutôt qu'un fichier local sur Render ?

Sur des plateformes PaaS comme **Render**, les conteneurs de Web Service utilisent un **système de fichiers éphémère** :
- À chaque redéploiement, mise à jour de code, redémarrage du serveur ou mise en veille/réveil sur le plan gratuit, le disque local du conteneur est réinitialisé à l'état du build.
- Si les étudiants étaient stockés dans un fichier local (JSON, SQLite, CSV…), **toutes les données ajoutées ou modifiées en ligne seraient définitivement perdues**.

En utilisant **PostgreSQL** (un service de base de données managé et séparé du conteneur applicatif), les données sont persistées sur un stockage dédié et indépendant du cycle de vie du serveur Node.js : elles restent intactes après un redémarrage ou un redéploiement.

