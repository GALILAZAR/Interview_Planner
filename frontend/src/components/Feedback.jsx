import React from 'react';

export default function Feedback({ error, retry }) {
  if (!error) return null;
  return (
    <div role="alert" className="notice">
      {error.message} {retry && <button onClick={retry}>Retry</button>}
    </div>
  );
}
