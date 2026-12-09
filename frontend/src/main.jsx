import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router';
import { useResource } from './lib/useResource';
import { api } from './lib/api';
import Feedback from './components/Feedback';
import Account from './pages/Account';
import Workspace from './pages/Workspace';
import Plan from './pages/Plan';
import './style.css';

function App() {
  const session = useResource('/auth/me');
  const [current, setCurrent] = useState(undefined);
  const [error, setError] = useState(null);
  const user = current === undefined ? session.data : current;
  if (current === undefined && session.loading) return <main>Opening workspace…</main>;
  if (current === undefined && session.error && session.error.status !== 401)
    return (
      <main>
        <Feedback error={session.error} retry={session.retry} />
      </main>
    );
  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
      setCurrent(null);
      setError(null);
    } catch (err) {
      setError(err);
    }
  }
  if (!user)
    return (
      <Routes>
        <Route path="/login" element={<Account key="login" onSignIn={setCurrent} />} />
        <Route
          path="/register"
          element={<Account key="register" register onSignIn={setCurrent} />}
        />
        <Route path="*" element={<Navigate replace to="/login" />} />
      </Routes>
    );
  return (
    <>
      <header>
        <Link className="brand" to="/">
          Fieldnotes
        </Link>
        <span>{user.username}</span>
        <button onClick={logout}>Sign out</button>
      </header>
      <Feedback error={error} />
      <Routes>
        <Route path="/" element={<Workspace />} />
        <Route path="/plans/:id" element={<Plan />} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </>
  );
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
