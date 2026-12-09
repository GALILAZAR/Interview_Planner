import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { postJson } from '../lib/api';
import Feedback from '../components/Feedback';

export default function Account({ register, onSignIn }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(null);
    try {
      onSignIn(await postJson('/auth/' + (register ? 'register' : 'login'), fields));
      navigate('/', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="account">
      <section className="cover">
        <span className="brand">Fieldnotes</span>
        <div>
          <p className="eyebrow">Interview planner</p>
          <h1>Prepare for your next role.</h1>
          <p>
            Turn a job description and your experience into questions, a preparation plan, and a
            tailored résumé.
          </p>
        </div>
      </section>
      <section className="accountForm">
        <h2>{register ? 'Create an account' : 'Welcome back'}</h2>
        <form onSubmit={submit}>
          {register && (
            <label>
              Name
              <input name="username" autoComplete="name" minLength={2} maxLength={80} required />
            </label>
          )}
          <label>
            Email address
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={register ? 'new-password' : 'current-password'}
              minLength={8}
              required
            />
          </label>
          {register && <small>Use at least 8 characters.</small>}
          <Feedback error={error} />
          <button className="primary" disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p>
          {register ? 'Already registered?' : 'New to Fieldnotes?'}{' '}
          <Link to={register ? '/login' : '/register'}>
            {register ? 'Sign in' : 'Create account'}
          </Link>
        </p>
      </section>
    </main>
  );
}
