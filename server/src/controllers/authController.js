import { signOwnerToken, setOwnerCookie, clearOwnerCookie } from '../middleware/auth.js';

export function postLogin(req, res) {
  const { username, password } = req.body || {};
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD || 'roofing2026!';

  if (username !== adminUser || password !== adminPass) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  const token = signOwnerToken();
  setOwnerCookie(res, token);
  res.json({ token, ok: true });
}

export function postLogout(req, res) {
  clearOwnerCookie(res);
  res.json({ ok: true });
}

export function getMe(req, res) {
  res.json({ authenticated: true, role: req.owner?.role || 'owner' });
}
