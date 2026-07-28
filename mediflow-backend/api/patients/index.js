const { query } = require('../../lib/db');
const { requireAuth, setCors } = require('../../lib/auth');

function uid() {
  return 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

module.exports = async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const accountId = requireAuth(req, res);
  if (!accountId) return;

  try {
    if (req.method === 'GET') {
      const rows = await query(
        'SELECT * FROM patients WHERE account_id = ? ORDER BY nom, prenom',
        [accountId]
      );
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      const p = req.body || {};
      const id = uid();
      await query(
        `INSERT INTO patients
         (id, account_id, nom, prenom, naissance, tel, email, secu, adresse, allergies, antecedents, notes, derniere_visite)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id, accountId,
          p.nom || 'Sans nom', p.prenom || 'Sans prénom',
          p.naissance || null, p.tel || '', p.email || '', p.secu || '',
          p.adresse || '', p.allergies || 'Aucune connue', p.antecedents || 'RAS',
          p.notes || '', p.derniereVisite || null
        ]
      );
      return res.status(201).json({ id, ...p });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
};
