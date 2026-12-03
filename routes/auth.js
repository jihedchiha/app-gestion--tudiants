const express = require('express');
const { setFlash } = require('../utils/constants');

const router = express.Router();

// Page de connexion administrateur
router.get('/login', (req, res) => {
  if (req.session && req.session.user) {
    return res.redirect('/');
  }
  return res.render('login', {
    title: 'Connexion administrateur',
    username: ''
  });
});

// Traitement du formulaire de connexion
router.post('/login', (req, res) => {
  const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  const adminUser = process.env.ADMIN_USER;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminUser || !adminPassword) {
    return res.status(500).render('login', {
      title: 'Connexion administrateur',
      username,
      error: "Configuration serveur incomplète : ADMIN_USER ou ADMIN_PASSWORD non défini."
    });
  }

  if (username === adminUser && password === adminPassword) {
    req.session.user = { username: adminUser };
    setFlash(req, 'success', `Bienvenue, ${adminUser} ! Vous êtes connecté.`);
    return res.redirect('/');
  }

  return res.status(401).render('login', {
    title: 'Connexion administrateur',
    username,
    error: 'Identifiant ou mot de passe incorrect.'
  });
});

// Déconnexion de l'administrateur
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Erreur lors de la déconnexion :', err);
    }
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
});

module.exports = router;

