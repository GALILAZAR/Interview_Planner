import React from 'react';
import { Link } from 'react-router';
import { useResource } from '../lib/useResource';
import Feedback from './Feedback';

export default function PlanHistory() {
  const { data, error, loading, retry } = useResource('/reports');
  return (
    <aside className="panel history">
      <h2>Saved plans</h2>
      {loading && <p role="status">Loading plans…</p>}
      <Feedback error={error} retry={retry} />
      {data?.length === 0 && <p>Your first plan will appear here once you generate it.</p>}
      {data?.map((plan) => (
        <Link key={plan.id} to={'/plans/' + plan.id}>
          <strong>{plan.title}</strong>
          <small>
            {new Date(plan.created_at).toLocaleDateString()} · {plan.score}% match
          </small>
        </Link>
      ))}
    </aside>
  );
}
