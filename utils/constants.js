// Listes officielles des filières et niveaux proposées dans les formulaires
const FILIERES = [
  'Génie Informatique',
  'Génie Civil',
  'Génie Électrique',
  'Génie Industriel'
];

const NIVEAUX = [
  '1ère année',
  '2ème année',
  '3ème année'
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NUMERO_REGEX = /^[A-Za-z0-9_-]{2,50}$/;

/**
 * Valide et nettoie les champs d'un formulaire étudiant.
 * @param {object} body - Corps de la requête HTTP
 * @param {object} options - Options de validation ({ requireNumero: boolean })
 * @returns {{ errors: string[], cleaned: object }}
 */
function validateEtudiant(body, { requireNumero = true } = {}) {
  const cleaned = {
    numero: typeof body.numero === 'string' ? body.numero.trim() : '',
    nom: typeof body.nom === 'string' ? body.nom.trim() : '',
    prenom: typeof body.prenom === 'string' ? body.prenom.trim() : '',
    email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
    filiere: typeof body.filiere === 'string' ? body.filiere.trim() : '',
    niveau: typeof body.niveau === 'string' ? body.niveau.trim() : ''
  };

  const errors = [];

  if (requireNumero) {
    if (!cleaned.numero) {
      errors.push("Le numéro d'étudiant est obligatoire.");
    } else if (!NUMERO_REGEX.test(cleaned.numero)) {
      errors.push("Le numéro d'étudiant doit contenir entre 2 et 50 caractères (lettres, chiffres, '-' ou '_').");
    }
  }

  if (!cleaned.nom) {
    errors.push('Le nom est obligatoire.');
  } else if (cleaned.nom.length > 100) {
    errors.push('Le nom ne doit pas dépasser 100 caractères.');
  }

  if (!cleaned.prenom) {
    errors.push('Le prénom est obligatoire.');
  } else if (cleaned.prenom.length > 100) {
    errors.push('Le prénom ne doit pas dépasser 100 caractères.');
  }

  if (!cleaned.email) {
    errors.push("L'adresse email est obligatoire.");
  } else if (!EMAIL_REGEX.test(cleaned.email) || cleaned.email.length > 150) {
    errors.push("Le format de l'adresse email est invalide.");
  }

  if (!FILIERES.includes(cleaned.filiere)) {
    errors.push('Veuillez sélectionner une filière valide.');
  }

  if (!NIVEAUX.includes(cleaned.niveau)) {
    errors.push('Veuillez sélectionner un niveau valide.');
  }

  return { errors, cleaned };
}

/**
 * Enregistre un message flash dans la session pour l'affichage à la requête suivante.
 */
function setFlash(req, type, message) {
  req.session.flash = { type, message };
}

module.exports = {
  FILIERES,
  NIVEAUX,
  validateEtudiant,
  setFlash
};

