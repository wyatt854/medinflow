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
      const c = req.body || {};
      await query(
        `UPDATE consultations SET patient_id=?, date=?, motif=?, diagnostic=?, traitement=?,
         duree=?, notes=?, tarif=?, paye=?
         WHERE id=? AND account_id=?`,
        [c.patientId, c.date, c.motif, c.diagnostic, c.traitement, c.duree, c.notes, c.tarif, c.paye ? 1 : 0, id, accountId]
      );
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      await query('DELETE FROM consultations WHERE id=? AND account_id=?', [id, accountId]);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
};
