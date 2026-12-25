"use client";

import { useCallback, useEffect, useState } from "react";

type State<T> = { url: string; data?: T; error?: string; ms?: number };

/** Fetches a /v1 URL, keeps the last answer on screen while the next one loads, and drops stale answers. */
export function useApi<T>(url: string, initial?: T) {
  const [state, setState] = useState<State<T>>({ url: "", data: initial });
  const [attempt, setAttempt] = useState(0);
  const token = `${url}#${attempt}`;

  useEffect(() => {
    const abort = new AbortController();
    const started = performance.now();
    fetch(url, { signal: abort.signal })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body?.error?.message ?? `HTTP ${res.status}`);
        setState({ url: token, data: body as T, ms: Math.max(1, Math.round(performance.now() - started)) });
      })
      .catch((err: Error) => {
        if (!abort.signal.aborted) setState((s) => ({ ...s, url: token, error: err.message }));
      });
    return () => abort.abort();
  }, [url, token]);

  const loading = state.url !== token;
  return { ...state, error: loading ? undefined : state.error, loading, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}
