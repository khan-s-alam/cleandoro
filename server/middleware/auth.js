import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';

export const AUTH_COOKIE_NAME = 'cleandoro_admin_token';

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'cleandoro-dev-secret-change-in-production';

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: admin.role,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
  );
}

export function setAuthCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
}

export function extractToken(req) {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, is_active, last_login_at FROM admins WHERE id = ? LIMIT 1',
      [payload.sub],
    );

    if (!rows.length || !rows[0].is_active) {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Session is invalid or account is disabled.' });
    }

    req.admin = rows[0];
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
}

