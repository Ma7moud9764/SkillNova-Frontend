import { useEffect, useState } from "react";
import { getErrorMessage } from "../config/errors";
import { getMatches } from "../services/matches";

// Loads the career matches. Returns { data, loading, error, retry }.
// Nothing is requested while `enabled` is false.
export function useMatches(enabled) {
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  const key = enabled ? `matches:${attempt}` : null;

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;

    getMatches()
      .then((data) => {
        if (!cancelled) setResult({ key, data, error: "" });
      })
      .catch((error) => {
        if (!cancelled) {
          setResult({ key, data: null, error: getErrorMessage(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [key]);

  const current = key !== null && result.key === key;
  return {
    data: current ? result.data : null,
    error: current ? result.error : "",
    loading: key !== null && !current,
    retry: () => setAttempt((n) => n + 1),
  };
}
