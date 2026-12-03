const { Pool } = require('pg');
require('dotenv').config();

// Activation du SSL uniquement en production (exigé par Render)
const isProduction = process.env.NODE_ENV === 'production';

if (!process.env.DATABASE_URL) {
  console.warn('Avertissement : la variable DATABASE_URL est absente. Vérifiez votre fichier .env.');
}

// Pool de connexions PostgreSQL partagé par toute l'application
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false
});

/**
 * Initialise la base de données en créant la table `etudiants` si elle n'existe pas.
 */
async function initDb() {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS etudiants (
      numero VARCHAR(50) PRIMARY KEY,
      nom VARCHAR(100) NOT NULL,
      prenom VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL,
      filiere VARCHAR(100) NOT NULL,
      niveau VARCHAR(50) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `;
  await pool.query(createTableQuery);
}

module.exports = {
  pool,
  initDb
};

