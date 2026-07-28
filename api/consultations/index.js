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
        'SELECT * FROM consultations WHERE account_id = ? ORDER BY date DESC',
        [accountId]
      );
      return res.status(200).json(rows);
    }

    if (req.method === 'POST') {
      const c = req.body || {};
      const id = uid();
      await query(
        `INSERT INTO consultations
         (id, account_id, patient_id, date, motif, diagnostic, traitement, duree, notes, tarif, paye)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id, accountId, c.patientId, c.date, c.motif || '', c.diagnostic || '',
          c.traitement || '', c.duree || 15, c.notes || '', c.tarif || 25, c.paye ? 1 : 0
        ]
      );
      return res.status(201).json({ id, ...c });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
};
