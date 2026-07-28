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
        'SELECT * FROM appointments WHERE account_id = ? ORDER BY date DESC, heure DESC',
        [accountId]
      );
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      const a = req.body || {};
      const id = uid();
      await query(
        `INSERT INTO appointments (id, account_id, patient_id, date, heure, motif, type, statut, rappel_envoye)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id, accountId, a.patientId, a.date, a.heure,
          a.motif || '', a.type || 'Consultation', a.statut || 'En attente',
          a.rappelEnvoye ? 1 : 0
        ]
      );
      return res.status(201).json({ id, ...a });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
};
