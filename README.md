# Fieldnotes — AI Interview Planner

A JavaScript full-stack app that turns a job description and a candidate profile into an interview plan. Each account has a private history of plans. Open a plan to practice technical and behavioral questions, read the interviewer's intention and answer guidance, review skill gaps, follow a daily preparation plan, or download a tailored résumé PDF.

## Run locally

Use Node.js 22.13+ (Node 24 recommended), npm, PostgreSQL 14+, and a Gemini API key with access to a text generation model.

1. Create a PostgreSQL database named `interview_planner` using pgAdmin or `CREATE DATABASE interview_planner;`. A Neon connection string also works.
2. From the extracted project directory, run `npm ci`.
3. Copy `backend/.env.example` to `backend/.env`. In Windows Command Prompt, run `copy backend\.env.example backend\.env`. On macOS or Linux, run `cp backend/.env.example backend/.env`.
4. Set `DATABASE_URL` to your database connection string. URL-encode special characters in local credentials. For Neon, use its full connection string including its SSL parameters.
5. Set `GEMINI_API_KEY`. Set `GEMINI_MODEL` to a model enabled for that key. The default is `gemini-2.5-flash`. Keep these values in the backend.
6. Run `npm run db:setup` to create the tables, then `npm run dev` to start the API and frontend together.
7. Open the Vite URL printed in the terminal (usually http://localhost:5173). Create an account, paste a job description, and supply a text-based résumé PDF or a description of your experience. Select **Generate interview plan**.

The API runs on port 4000 by default. Set `VITE_API_URL` in `frontend/.env` to configure the frontend API base URL; `/api` uses the Vite proxy during development and the same-origin API in a single-server build. For a single-server build, run `npm run build` and `npm start`, then open http://localhost:4000. On a deployed HTTPS server, set NODE_ENV=production so session cookies require HTTPS.

## Structure

- **frontend/src/pages** — account forms, planner workspace, and report details.
- **frontend/src/components** — reusable feedback and report history.
- **frontend/src/lib** — shared API client and cancellable data-loading hook.
- **backend/src/routes** — authentication, report generation, history, and PDF endpoints.
- **backend/src/services** — session lifecycle, Gemini generation, PDF extraction and export.
- **backend/src/lib** — PostgreSQL pool and HTTP error type.
- **backend/db** — repeatable schema setup and SQL definitions.

## Data and generation

PostgreSQL stores users, hashed session tokens with expiry, and reports linked to their owners. Each report stores its validated question sets, preparation plan, and tailored résumé together as JSONB. PDF export reuses the saved résumé without making another AI request. Source PDF bytes are processed in memory. Generation sends the job description, background, and extracted résumé text to Gemini. The match score is a model estimate. Review the generated résumé before sending it to an employer.

## API

| Method | Endpoint | Result |
| --- | --- | --- |
| POST | /api/auth/register | Create account and session |
| POST | /api/auth/login | Sign in |
| GET | /api/auth/me | Current account |
| POST | /api/auth/logout | Revoke current session |
| POST | /api/reports | Generate and save a report |
| GET | /api/reports | Signed-in user's report history |
| GET | /api/reports/:id | Read a saved plan |
| GET | /api/reports/:id/resume.pdf | Download its résumé |

Report creation accepts multipart fields jobDescription, selfDescription, and resume. Upload one text-based PDF up to 5 MB. For scanned or encrypted PDFs, enter the background manually. A provider error leaves the form available for retry. If the server fails at startup, check DATABASE_URL and run the schema setup before starting it again.
