// =====================================================
// lib/auth.js — helpers JWT partagés
// =====================================================
const jwt = require('jsonwebtoken');

function signToken(accountId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET manquant dans les variables d'environnement.");
  }
  return jwt.sign({ accountId }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

function verifyToken(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    return null;
  }
}

function requireAuth(req, res) {
  const payload = verifyToken(req);
  if (!payload) {
    res.status(401).json({ error: 'Non authentifié. Merci de vous reconnecter.' });
    return null;
  }
  return payload.accountId;
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

module.exports = { signToken, verifyToken, requireAuth, setCors };
