import { readFile } from 'node:fs/promises';
import { db } from '../src/lib/db.js';

try {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await db.query(schema);
  console.log('Interview planner tables are ready.');
} finally {
  await db.end();
}
