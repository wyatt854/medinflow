const bcrypt = require('bcryptjs');
const { query } = require('../../lib/db');
const { signToken, setCors } = require('../../lib/auth');

module.exports = async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });

  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis.' });
    }

    const rows = await query('SELECT * FROM accounts WHERE email = ?', [email.toLowerCase()]);
    if (!rows.length) {
      return res.status(401).json({ error: 'Aucun compte trouvé pour cet email.' });
    }
    const account = rows[0];
    const valid = await bcrypt.compare(password, account.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Mot de passe incorrect.' });
    }

    const token = signToken(account.id);
    return res.status(200).json({
      token,
      account: {
        id: account.id,
        email: account.email,
        prenom: account.prenom,
        nom: account.nom,
        role: account.role
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur lors de la connexion.' });
  }
};
