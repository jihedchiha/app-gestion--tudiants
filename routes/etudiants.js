const express = require('express');
const { pool } = require('../db');
const { FILIERES, NIVEAUX, validateEtudiant, setFlash } = require('../utils/constants');

const router = express.Router();

/**
 * Construit dynamiquement la requête SELECT avec filtres de recherche et dropdowns.
 */
function buildFilterQuery(queryParams) {
  const q = typeof queryParams.q === 'string' ? queryParams.q.trim() : '';
  const filiere = typeof queryParams.filiere === 'string' ? queryParams.filiere.trim() : '';
  const niveau = typeof queryParams.niveau === 'string' ? queryParams.niveau.trim() : '';

  const conditions = [];
  const values = [];

  if (q) {
    values.push(`%${q}%`);
    const idx = values.length;
    conditions.push(`(numero ILIKE $${idx} OR nom ILIKE $${idx} OR prenom ILIKE $${idx})`);
  }

  if (filiere && FILIERES.includes(filiere)) {
    values.push(filiere);
    conditions.push(`filiere = $${values.length}`);
  }

  if (niveau && NIVEAUX.includes(niveau)) {
    values.push(niveau);
    conditions.push(`niveau = $${values.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT numero, nom, prenom, email, filiere, niveau, created_at
    FROM etudiants
    ${whereClause}
    ORDER BY created_at DESC, nom ASC
  `;

  return {
    sql,
    values,
    filters: { q, filiere, niveau }
  };
}

/**
 * Échappe une valeur pour l'export CSV selon la norme RFC 4180.
 */
function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// Liste des étudiants avec recherche et filtrage
router.get('/', async (req, res, next) => {
  try {
    const { sql, values, filters } = buildFilterQuery(req.query);
    const { rows: etudiants } = await pool.query(sql, values);

    res.render('index', {
      title: 'Liste des étudiants',
      etudiants,
      filters,
      filieres: FILIERES,
      niveaux: NIVEAUX
    });
  } catch (err) {
    next(err);
  }
});

// Alias pratique vers la liste des étudiants
router.get('/etudiants', (req, res) => {
  const queryString = req.originalUrl.includes('?')
    ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
    : '';
  res.redirect(`/${queryString}`);
});

// Export CSV de la liste (respecte les filtres actifs)
router.get('/etudiants/export', async (req, res, next) => {
  try {
    const { sql, values } = buildFilterQuery(req.query);
    const { rows: etudiants } = await pool.query(sql, values);

    const headers = ['Numéro', 'Nom', 'Prénom', 'Email', 'Filière', 'Niveau', 'Date de création'];
    const lines = [headers.map(escapeCsvCell).join(',')];

    for (const etu of etudiants) {
      const dateStr = etu.created_at
        ? new Date(etu.created_at).toISOString().slice(0, 19).replace('T', ' ')
        : '';
      lines.push(
        [
          etu.numero,
          etu.nom,
          etu.prenom,
          etu.email,
          etu.filiere,
          etu.niveau,
          dateStr
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    // BOM UTF-8 pour une ouverture correcte des accents dans Excel
    const csvContent = '\uFEFF' + lines.join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="etudiants.csv"');
    res.send(csvContent);
  } catch (err) {
    next(err);
  }
});

// Formulaire d'ajout d'un étudiant
router.get('/etudiants/ajouter', (req, res) => {
  res.render('ajouter', {
    title: 'Ajouter un étudiant',
    etudiant: {},
    errors: [],
    filieres: FILIERES,
    niveaux: NIVEAUX
  });
});

// Traitement de l'ajout d'un étudiant
router.post('/etudiants/ajouter', async (req, res, next) => {
  const { errors, cleaned } = validateEtudiant(req.body, { requireNumero: true });

  if (errors.length > 0) {
    return res.status(400).render('ajouter', {
      title: 'Ajouter un étudiant',
      etudiant: cleaned,
      errors,
      filieres: FILIERES,
      niveaux: NIVEAUX
    });
  }

  try {
    // Vérification explicite d'unicité du numéro avant insertion
    const existing = await pool.query('SELECT 1 FROM etudiants WHERE numero = $1', [cleaned.numero]);
    if (existing.rowCount > 0) {
      return res.status(409).render('ajouter', {
        title: 'Ajouter un étudiant',
        etudiant: cleaned,
        errors: [`Un étudiant avec le numéro "${cleaned.numero}" existe déjà.`],
        filieres: FILIERES,
        niveaux: NIVEAUX
      });
    }

    await pool.query(
      `INSERT INTO etudiants (numero, nom, prenom, email, filiere, niveau)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [cleaned.numero, cleaned.nom, cleaned.prenom, cleaned.email, cleaned.filiere, cleaned.niveau]
    );

    setFlash(req, 'success', `L'étudiant ${cleaned.prenom} ${cleaned.nom} (${cleaned.numero}) a été ajouté avec succès.`);
    return res.redirect('/');
  } catch (err) {
    // Garde-fou en cas de conflit simultané (code PostgreSQL 23505 = unique_violation)
    if (err.code === '23505') {
      return res.status(409).render('ajouter', {
        title: 'Ajouter un étudiant',
        etudiant: cleaned,
        errors: [`Un étudiant avec le numéro "${cleaned.numero}" existe déjà.`],
        filieres: FILIERES,
        niveaux: NIVEAUX
      });
    }
    return next(err);
  }
});

// Formulaire de modification pré-rempli
router.get('/etudiants/:numero/modifier', async (req, res, next) => {
  try {
    const { numero } = req.params;
    const { rows } = await pool.query(
      'SELECT numero, nom, prenom, email, filiere, niveau FROM etudiants WHERE numero = $1',
      [numero]
    );

    if (rows.length === 0) {
      setFlash(req, 'danger', `Aucun étudiant trouvé avec le numéro "${numero}".`);
      return res.redirect('/');
    }

    return res.render('modifier', {
      title: `Modifier l'étudiant ${numero}`,
      etudiant: rows[0],
      errors: [],
      filieres: FILIERES,
      niveaux: NIVEAUX
    });
  } catch (err) {
    return next(err);
  }
});

// Traitement de la modification (le numéro reste inchangé)
router.post('/etudiants/:numero/modifier', async (req, res, next) => {
  const { numero } = req.params;
  const { errors, cleaned } = validateEtudiant(req.body, { requireNumero: false });
  cleaned.numero = numero;

  if (errors.length > 0) {
    return res.status(400).render('modifier', {
      title: `Modifier l'étudiant ${numero}`,
      etudiant: cleaned,
      errors,
      filieres: FILIERES,
      niveaux: NIVEAUX
    });
  }

  try {
    const result = await pool.query(
      `UPDATE etudiants
       SET nom = $1, prenom = $2, email = $3, filiere = $4, niveau = $5
       WHERE numero = $6`,
      [cleaned.nom, cleaned.prenom, cleaned.email, cleaned.filiere, cleaned.niveau, numero]
    );

    if (result.rowCount === 0) {
      setFlash(req, 'danger', `Impossible de modifier : l'étudiant "${numero}" est introuvable.`);
      return res.redirect('/');
    }

    setFlash(req, 'success', `Les informations de ${cleaned.prenom} ${cleaned.nom} (${numero}) ont été mises à jour.`);
    return res.redirect('/');
  } catch (err) {
    return next(err);
  }
});

// Suppression d'un étudiant
router.post('/etudiants/:numero/supprimer', async (req, res, next) => {
  try {
    const { numero } = req.params;
    const result = await pool.query(
      'DELETE FROM etudiants WHERE numero = $1 RETURNING nom, prenom',
      [numero]
    );

    if (result.rowCount === 0) {
      setFlash(req, 'danger', `Aucun étudiant trouvé avec le numéro "${numero}".`);
      return res.redirect('/');
    }

    const deleted = result.rows[0];
    setFlash(req, 'success', `L'étudiant ${deleted.prenom} ${deleted.nom} (${numero}) a été supprimé.`);
    return res.redirect('/');
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

