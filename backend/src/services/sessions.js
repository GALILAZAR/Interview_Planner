import { createHash, randomBytes } from 'node:crypto';
import { db } from '../lib/db.js';
import { HttpError } from '../lib/errors.js';

const duration = 7 * 24 * 60 * 60 * 1000;
const cookie = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};
const digest = (token) => createHash('sha256').update(token).digest('hex');

export async function startSession(res, userId) {
  const token = randomBytes(32).toString('hex');
  await db.query('DELETE FROM sessions WHERE expires_at <= now()');
  await db.query('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES ($1,$2,$3)', [
    digest(token),
    userId,
    new Date(Date.now() + duration),
  ]);
  res.cookie('session', token, { ...cookie, maxAge: duration });
}

export async function requireUser(req, res, next) {
  const hash = digest(req.cookies.session || '');
  const { rows } = await db.query(
    'SELECT u.id,u.username,u.email FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token_hash=$1 AND s.expires_at>now()',
    [hash],
  );
  if (!rows.length) throw new HttpError(401, 'Please sign in to continue.');
  req.user = rows[0];
  next();
}

export async function endSession(req, res) {
  await db.query('DELETE FROM sessions WHERE token_hash=$1', [digest(req.cookies.session || '')]);
  res.clearCookie('session', cookie).sendStatus(204);
}
