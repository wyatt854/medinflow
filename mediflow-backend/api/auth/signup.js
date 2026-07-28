const bcrypt = require('bcryptjs');
const { query } = require('../../lib/db');
const { signToken, setCors } = require('../../lib/auth');

function uid() {
  return 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

module.exports = async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });

  try {
    const { email, password, prenom, nom, role } = req.body || {};
    if (!email || !password || !prenom || !nom) {
      return res.status(400).json({ error: 'Champs manquants (email, mot de passe, prénom, nom).' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
    }

    const existing = await query('SELECT id FROM accounts WHERE email = ?', [email.toLowerCase()]);
    if (existing.length) {
      return res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });
    }

    const id = uid();
    const passwordHash = await bcrypt.hash(password, 10);

    await query(
      'INSERT INTO accounts (id, email, password_hash, prenom, nom, role) VALUES (?, ?, ?, ?, ?, ?)',
      [id, email.toLowerCase(), passwordHash, prenom, nom, role || 'Médecine générale']
    );

    const token = signToken(id);
    return res.status(201).json({
      token,
      account: { id, email: email.toLowerCase(), prenom, nom, role: role || 'Médecine générale' }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erreur serveur lors de la création du compte.' });
  }
};
