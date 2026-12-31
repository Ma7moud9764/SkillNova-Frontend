import { useEffect, useState } from "react";
import { getErrorMessage } from "../config/errors";
import { getRoadmap } from "../services/roadmap";

export function useRoadmap(trackId, assessed) {
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  const key = trackId ? `${trackId}:${assessed}:${attempt}` : null;

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;

    getRoadmap(trackId, assessed)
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
  }, [key, trackId, assessed]);

  const current = key !== null && result.key === key;
  return {
    data: current ? result.data : null,
    error: current ? result.error : "",
    loading: key !== null && !current,
    retry: () => setAttempt((n) => n + 1),
  };
}
