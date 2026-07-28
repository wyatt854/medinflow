// =====================================================
// lib/db.js
// Connexion MySQL — configuration lue depuis les variables
// d'environnement (.env en local, "Environment Variables"
// sur Vercel). AUCUN identifiant en dur ici.
// =====================================================
const mysql = require('mysql2/promise');

// En serverless, chaque invocation peut réutiliser une connexion déjà
// chaude si le conteneur est recyclé par Vercel. On garde donc le pool
// en dehors du handler pour éviter de recréer une connexion à chaque appel.
let pool;

function getPool() {
  if (!pool) {
    const requiredVars = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_NAME'];
    const missing = requiredVars.filter((v) => !process.env[v]);
    if (missing.length) {
      throw new Error(
        `Variables d'environnement manquantes : ${missing.join(', ')}. ` +
        `Vérifie ton fichier .env (local) ou les Environment Variables du projet Vercel.`
      );
    }

    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 5, // volontairement bas : Vercel peut lancer plusieurs instances en //
      queueLimit: 0,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
    });
  }
  return pool;
}

async function query(sql, params = []) {
  const p = getPool();
  const [rows] = await p.execute(sql, params);
  return rows;
}

module.exports = { getPool, query };
