import { useEffect, useState } from 'react';
import { api } from './api';

export function useResource(path) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api(path, { signal: controller.signal })
      .then((data) => setResult({ path, attempt, data }))
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ path, attempt, error });
      });
    return () => controller.abort();
  }, [path, attempt]);
  const current = result?.path === path && result.attempt === attempt ? result : null;
  return { ...current, loading: !current, retry: () => setAttempt((n) => n + 1) };
}
