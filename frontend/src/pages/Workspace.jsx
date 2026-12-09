import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../lib/api';
import PlanHistory from '../components/PlanHistory';
import Feedback from '../components/Feedback';

export default function Workspace() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get('resume');
    if (!file.size) data.delete('resume');
    setError(null);
    if (!file.size && data.get('selfDescription').trim().length < 15) {
      setError(new Error('Upload a résumé or describe your background in at least 15 characters.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) return setError(new Error('Choose a PDF under 5 MB.'));
    setBusy(true);
    try {
      const plan = await api('/reports', { method: 'POST', body: data });
      navigate('/plans/' + plan.id);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main>
      <p className="eyebrow">Your workspace</p>
      <h1>Interview planner</h1>
      <div className="grid">
        <section className="panel">
          <h2>Create a plan</h2>
          <form onSubmit={submit}>
            <label>
              Job description
              <textarea
                name="jobDescription"
                rows={6}
                minLength={20}
                maxLength={20000}
                required
                placeholder="Paste the role, responsibilities, and requirements."
              />
            </label>
            <label>
              Your background
              <textarea
                name="selfDescription"
                rows={4}
                maxLength={20000}
                placeholder="Describe your projects, skills, and experience."
              />
            </label>
            <label>
              Résumé PDF
              <input name="resume" type="file" accept="application/pdf,.pdf" />
            </label>
            <small>
              Provide your background, a text-based PDF up to 5 MB, or both. Generating a plan sends
              these details and the job description to Gemini.
            </small>
            <Feedback error={error} />
            <button disabled={busy} className="primary">
              {busy ? 'Generating your plan…' : 'Generate interview plan →'}
            </button>
          </form>
        </section>
        <PlanHistory />
      </div>
    </main>
  );
}
