require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const { initDb } = require('./db');
const { injectViewLocals, requireAuth } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const etudiantsRoutes = require('./routes/etudiants');
const statsRoutes = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Indispensable derrière le reverse proxy de Render pour les cookies sécurisés
if (isProduction) {
  app.set('trust proxy', 1);
}

// Moteur de templates EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares de parsing et fichiers statiques
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Configuration de la session administrateur
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret-a-remplacer-en-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: 1000 * 60 * 60 * 4 // 4 heures
    }
  })
);

app.use(injectViewLocals);

// Route publique : connexion / déconnexion
app.use('/', authRoutes);

// Toutes les autres routes nécessitent une session administrateur valide
app.use(requireAuth);
app.use('/', etudiantsRoutes);
app.use('/', statsRoutes);

// Gestion des pages introuvables (404)
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Page introuvable'
  });
});

// Gestion centralisée des erreurs serveur (500)
app.use((err, req, res, next) => {
  console.error('Erreur serveur :', err);
  res.status(500).render('error', {
    title: 'Erreur serveur',
    message: isProduction
      ? 'Une erreur interne est survenue. Veuillez réessayer plus tard.'
      : err.message
  });
});

// Initialisation de la base puis démarrage du serveur HTTP
async function startServer() {
  if (!process.env.ADMIN_USER || !process.env.ADMIN_PASSWORD) {
    console.warn('Avertissement : ADMIN_USER ou ADMIN_PASSWORD non défini dans les variables d\'environnement.');
  }

  try {
    await initDb();
    console.log('Base de données prête (table etudiants vérifiée).');
  } catch (err) {
    console.error('Impossible d\'initialiser la table etudiants :', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT} (mode: ${process.env.NODE_ENV || 'development'})`);
  });
}

startServer();

