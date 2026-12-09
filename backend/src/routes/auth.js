import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { HttpError } from '../lib/errors.js';
import { startSession, requireUser, endSession } from '../services/sessions.js';

export const auth = Router();
const credentials = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z
    .string()
    .min(8)
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password must fit within 72 bytes.'),
});
auth.post('/register', async (req, res) => {
  const { username, email, password } = credentials
    .extend({ username: z.string().trim().min(2).max(80) })
    .parse(req.body);
  const result = await db.query(
    'INSERT INTO users(username,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT(email) DO NOTHING RETURNING id,username,email',
    [username, email, await bcrypt.hash(password, 12)],
  );
  if (!result.rowCount) throw new HttpError(409, 'An account already uses this email.');
  await startSession(res, result.rows[0].id);
  res.status(201).json(result.rows[0]);
});
auth.post('/login', async (req, res) => {
  const { email, password } = credentials.parse(req.body);
  const { rows } = await db.query('SELECT * FROM users WHERE email=$1', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    throw new HttpError(401, 'Email or password is incorrect.');
  await startSession(res, user.id);
  res.json({ id: user.id, username: user.username, email });
});
auth.get('/me', requireUser, (req, res) => res.json(req.user));
auth.post('/logout', endSession);
