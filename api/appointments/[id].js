const { query } = require('../../lib/db');
const { requireAuth, setCors } = require('../../lib/auth');

module.exports = async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const accountId = requireAuth(req, res);
  if (!accountId) return;

  const { id } = req.query;

  try {
    if (req.method === 'PUT') {
      const a = req.body || {};
      await query(
        `UPDATE appointments SET patient_id=?, date=?, heure=?, motif=?, type=?, statut=?, rappel_envoye=?
         WHERE id=? AND account_id=?`,
        [a.patientId, a.date, a.heure, a.motif, a.type, a.statut, a.rappelEnvoye ? 1 : 0, id, accountId]
      );
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      await query('DELETE FROM appointments WHERE id=? AND account_id=?', [id, accountId]);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
};
