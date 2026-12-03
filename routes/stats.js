const express = require('express');
const { pool } = require('../db');
const { FILIERES, NIVEAUX } = require('../utils/constants');

const router = express.Router();

/**
 * Construit un tableau complet de répartition en incluant les catégories à 0 étudiant.
 */
function mapCounts(orderedLabels, rows, keyName) {
  const countsMap = new Map();
  for (const row of rows) {
    countsMap.set(row[keyName], Number(row.total));
  }
  return orderedLabels.map((label) => ({
    label,
    total: countsMap.get(label) || 0
  }));
}

// Page des statistiques (tableaux + graphiques Chart.js)
router.get('/statistiques', async (req, res, next) => {
  try {
    const [totalResult, filiereResult, niveauResult] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM etudiants'),
      pool.query('SELECT filiere, COUNT(*) AS total FROM etudiants GROUP BY filiere'),
      pool.query('SELECT niveau, COUNT(*) AS total FROM etudiants GROUP BY niveau')
    ]);

    const totalEtudiants = Number(totalResult.rows[0].total) || 0;
    const parFiliere = mapCounts(FILIERES, filiereResult.rows, 'filiere');
    const parNiveau = mapCounts(NIVEAUX, niveauResult.rows, 'niveau');

    res.render('stats', {
      title: 'Statistiques des étudiants',
      totalEtudiants,
      parFiliere,
      parNiveau
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

