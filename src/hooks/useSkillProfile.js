import { useEffect, useState } from "react";
import { getErrorMessage } from "../config/errors";
import { getSkillProfile } from "../services/skillProfile";

// Loads the skill profile for a track. Returns { profile, loading, error,
// retry }. Nothing is requested while `enabled` is false or there is no track.
export function useSkillProfile(trackId, enabled) {
  const [result, setResult] = useState({ key: null, profile: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  const key = enabled && trackId ? `${trackId}:${attempt}` : null;

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;

    getSkillProfile(trackId)
      .then((profile) => {
        if (!cancelled) setResult({ key, profile, error: "" });
      })
      .catch((error) => {
        if (!cancelled) {
          setResult({ key, profile: null, error: getErrorMessage(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [key, trackId]);

  const current = key !== null && result.key === key;
  return {
    profile: current ? result.profile : null,
    error: current ? result.error : "",
    loading: key !== null && !current,
    retry: () => setAttempt((n) => n + 1),
  };
}
