import jwt from 'jsonwebtoken';

export const OWNER_COOKIE = 'owner_token';

export function signOwnerToken() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return jwt.sign({ role: 'owner' }, secret, { expiresIn: '12h' });
}

function cookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    // In production the frontend and API are on different domains
    // (Vercel/Netlify vs Render/Railway), so the cookie must be
    // SameSite=None + Secure to survive a cross-site fetch. Locally both
    // run on http://localhost, where SameSite=Lax is what actually works
    // (browsers reject `Secure` cookies over plain http).
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 12 * 60 * 60 * 1000
  };
}

export function setOwnerCookie(res, token) {
  res.cookie(OWNER_COOKIE, token, cookieOptions());
}

export function clearOwnerCookie(res) {
  res.clearCookie(OWNER_COOKIE, { ...cookieOptions(), maxAge: undefined });
}

// Protects every /api/admin/* route. Looks for the session cookie first
// (what the owner-panel SPA uses) and falls back to a Bearer token so the
// API is still curl/Postman-testable without a cookie jar.
export function requireOwnerAuth(req, res, next) {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null;
  const token = req.cookies?.[OWNER_COOKIE] || bearer;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.owner = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}
