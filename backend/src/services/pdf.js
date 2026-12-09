import { PDFParse } from 'pdf-parse';
import PDFDocument from 'pdfkit';
import { HttpError } from '../lib/errors.js';

export async function extractResume(file) {
  if (!file) return '';
  if (!file.buffer.subarray(0, 5).equals(Buffer.from('%PDF-')))
    throw new HttpError(400, 'Choose a PDF file.');
  const parser = new PDFParse({ data: new Uint8Array(file.buffer) });
  try {
    const { text } = await parser.getText({ pageJoiner: '' });
    if (text.trim().length < 15) throw new Error('Empty PDF');
    return text.trim();
  } catch {
    throw new HttpError(422, 'Use a readable, text-based PDF or enter your background manually.');
  } finally {
    await parser.destroy();
  }
}

export function sendResume(res, resume) {
  res.attachment('tailored-resume.pdf');
  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    info: { Title: resume.name + ' — Resume' },
  });
  doc.pipe(res);
  doc.font('Helvetica-Bold').fontSize(23).text(resume.name);
  for (const section of resume.sections) {
    doc.moveDown(0.6).font('Helvetica-Bold').fontSize(13).text(section.heading);
    doc.moveDown(0.3).font('Helvetica').fontSize(11);
    for (const line of section.lines) doc.text(line, { paragraphGap: 4 });
  }
  doc.end();
}
