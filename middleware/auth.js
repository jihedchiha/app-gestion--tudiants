const { setFlash } = require('../utils/constants');

/**
 * Expose l'utilisateur connecté, le message flash et le chemin actif aux vues EJS.
 */
function injectViewLocals(req, res, next) {
  res.locals.isAuthenticated = Boolean(req.session && req.session.user);
  res.locals.currentUser = req.session ? req.session.user : null;
  res.locals.currentPath = req.path;

  // Récupère et consomme le message flash unique
  res.locals.flash = req.session && req.session.flash ? req.session.flash : null;
  if (req.session) {
    delete req.session.flash;
  }

  next();
}

/**
 * Protège les routes privées en redirigeant vers /login si l'administrateur n'est pas connecté.
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  if (req.path !== '/') {
    setFlash(req, 'warning', 'Veuillez vous connecter pour accéder à cette page.');
  }
  return res.redirect('/login');
}

module.exports = {
  injectViewLocals,
  requireAuth
};

