import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { ZodError } from 'zod';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { db } from './lib/db.js';
import { auth } from './routes/auth.js';
import { reports } from './routes/reports.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }), cookieParser());
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && req.headers['sec-fetch-site'] === 'cross-site')
    return res.sendStatus(403);
  next();
});
app.use('/api/auth', auth);
app.use('/api/reports', reports);
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
const dist = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));
app.use(express.static(dist));
app.get('/{*page}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ZodError) {
    const issue = error.issues[0];
    return res.status(400).json({ message: issue.path.join('.') + ': ' + issue.message });
  }
  if (error instanceof multer.MulterError)
    return res
      .status(400)
      .json({ message: 'Upload one PDF up to 5 MB and check the text length.' });
  if (!error.status) console.error('Request failed:', error.code || error.name);
  res
    .status(error.status || 500)
    .json({
      message: error.status ? error.message : 'The server could not complete this request.',
    });
});
await db.query('SELECT id FROM users LIMIT 0');
const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log('Interview planner listening on port', port));
