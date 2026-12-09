import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { HttpError } from '../lib/errors.js';
import { requireUser } from '../services/sessions.js';
import { generatePlan } from '../services/planner.js';
import { extractResume, sendResume } from '../services/pdf.js';

export const reports = Router();
reports.use(requireUser);
const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 2, fieldSize: 100000 },
});

reports.get('/', async (req, res) => {
  const { rows } = await db.query(
    "SELECT id,created_at,content->>'title' AS title,content->'matchScore' AS score FROM reports WHERE user_id=$1 ORDER BY created_at DESC",
    [req.user.id],
  );
  res.json(rows);
});

reports.post('/', upload.single('resume'), async (req, res) => {
  const fields = z
    .object({
      jobDescription: z.string().trim().min(20).max(20000),
      selfDescription: z.string().trim().max(20000).default(''),
    })
    .parse(req.body);
  const resume = await extractResume(req.file);
  if (!resume && fields.selfDescription.length < 15)
    throw new HttpError(400, 'Add a résumé or at least 15 characters about your background.');
  if (resume.length > 50000)
    throw new HttpError(400, 'Please shorten your résumé to 50,000 characters.');
  const plan = await generatePlan({ ...fields, resume });
  const { rows } = await db.query(
    'INSERT INTO reports(user_id, content) VALUES ($1,$2) RETURNING id',
    [req.user.id, plan],
  );
  res.status(201).json(rows[0]);
});

reports.param('id', async (req, res, next, id) => {
  if (!z.string().uuid().safeParse(id).success) throw new HttpError(404, 'Plan not found.');
  const { rows } = await db.query('SELECT content FROM reports WHERE id=$1 AND user_id=$2', [
    id,
    req.user.id,
  ]);
  if (!rows.length) throw new HttpError(404, 'Plan not found.');
  req.plan = rows[0].content;
  next();
});
reports.get('/:id', (req, res) => {
  const { resume, ...plan } = req.plan;
  res.json(plan);
});
reports.get('/:id/resume.pdf', (req, res) => sendResume(res, req.plan.resume));
