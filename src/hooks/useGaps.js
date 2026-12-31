import { useEffect, useState } from "react";
import { getErrorMessage } from "../config/errors";
import { getGaps } from "../services/gaps";

// Loads the skill gaps of a track. Returns { data, loading, error, retry }.
// `data` is null when the track has no gap data yet. Nothing is requested
// while `enabled` is false or there is no track.
export function useGaps(trackId, enabled) {
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  const key = enabled && trackId ? `${trackId}:${attempt}` : null;

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;

    getGaps(trackId)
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
  }, [key, trackId]);

  const current = key !== null && result.key === key;
  return {
    data: current ? result.data : null,
    error: current ? result.error : "",
    loading: key !== null && !current,
    retry: () => setAttempt((n) => n + 1),
  };
}
