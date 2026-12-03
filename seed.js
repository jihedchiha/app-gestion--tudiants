require('dotenv').config();
const { pool, initDb } = require('./db');

// Jeu de 15 étudiants fictifs répartis sur les 4 filières et 3 niveaux
const etudiantsTest = [
  { numero: 'ETU2026001', nom: 'Benali', prenom: 'Yasmine', email: 'yasmine.benali@exemple.com', filiere: 'Génie Informatique', niveau: '1ère année' },
  { numero: 'ETU2026002', nom: 'El Amrani', prenom: 'Karim', email: 'karim.elamrani@exemple.com', filiere: 'Génie Informatique', niveau: '2ème année' },
  { numero: 'ETU2026003', nom: 'Moreau', prenom: 'Lucas', email: 'lucas.moreau@exemple.com', filiere: 'Génie Informatique', niveau: '3ème année' },
  { numero: 'ETU2026004', nom: 'Tazi', prenom: 'Salma', email: 'salma.tazi@exemple.com', filiere: 'Génie Informatique', niveau: '2ème année' },
  { numero: 'ETU2026005', nom: 'Dupont', prenom: 'Camille', email: 'camille.dupont@exemple.com', filiere: 'Génie Civil', niveau: '1ère année' },
  { numero: 'ETU2026006', nom: 'Idrissi', prenom: 'Omar', email: 'omar.idrissi@exemple.com', filiere: 'Génie Civil', niveau: '2ème année' },
  { numero: 'ETU2026007', nom: 'Bernard', prenom: 'Chloé', email: 'chloe.bernard@exemple.com', filiere: 'Génie Civil', niveau: '3ème année' },
  { numero: 'ETU2026008', nom: 'Mansouri', prenom: 'Nabil', email: 'nabil.mansouri@exemple.com', filiere: 'Génie Civil', niveau: '1ère année' },
  { numero: 'ETU2026009', nom: 'Laurent', prenom: 'Hugo', email: 'hugo.laurent@exemple.com', filiere: 'Génie Électrique', niveau: '1ère année' },
  { numero: 'ETU2026010', nom: 'Chraibi', prenom: 'Inès', email: 'ines.chraibi@exemple.com', filiere: 'Génie Électrique', niveau: '2ème année' },
  { numero: 'ETU2026011', nom: 'Petit', prenom: 'Thomas', email: 'thomas.petit@exemple.com', filiere: 'Génie Électrique', niveau: '3ème année' },
  { numero: 'ETU2026012', nom: 'Kabbaj', prenom: 'Mehdi', email: 'mehdi.kabbaj@exemple.com', filiere: 'Génie Industriel', niveau: '1ère année' },
  { numero: 'ETU2026013', nom: 'Roux', prenom: 'Léa', email: 'lea.roux@exemple.com', filiere: 'Génie Industriel', niveau: '2ème année' },
  { numero: 'ETU2026014', nom: 'Berrada', prenom: 'Amine', email: 'amine.berrada@exemple.com', filiere: 'Génie Industriel', niveau: '3ème année' },
  { numero: 'ETU2026015', nom: 'Girard', prenom: 'Manon', email: 'manon.girard@exemple.com', filiere: 'Génie Informatique', niveau: '3ème année' }
];

async function seed() {
  try {
    console.log('Initialisation de la table etudiants...');
    await initDb();

    const insertQuery = `
      INSERT INTO etudiants (numero, nom, prenom, email, filiere, niveau)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (numero) DO NOTHING
    `;

    let inserted = 0;
    for (const etudiant of etudiantsTest) {
      const result = await pool.query(insertQuery, [
        etudiant.numero,
        etudiant.nom,
        etudiant.prenom,
        etudiant.email,
        etudiant.filiere,
        etudiant.niveau
      ]);
      if (result.rowCount > 0) {
        inserted++;
      }
    }

    console.log(`Seed terminé : ${inserted} étudiant(s) inséré(s) sur ${etudiantsTest.length} (${etudiantsTest.length - inserted} déjà présent(s)).`);
  } catch (err) {
    console.error('Erreur lors du seed de la base de données :', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();

