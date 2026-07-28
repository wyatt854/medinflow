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
      const p = req.body || {};
      await query(
        `UPDATE patients SET nom=?, prenom=?, naissance=?, tel=?, email=?, secu=?, adresse=?,
         allergies=?, antecedents=?, notes=?, derniere_visite=?
         WHERE id=? AND account_id=?`,
        [
          p.nom, p.prenom, p.naissance || null, p.tel, p.email, p.secu, p.adresse,
          p.allergies, p.antecedents, p.notes, p.derniereVisite || null,
          id, accountId
        ]
      );
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      await query('DELETE FROM patients WHERE id=? AND account_id=?', [id, accountId]);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur.' });
  }
};
