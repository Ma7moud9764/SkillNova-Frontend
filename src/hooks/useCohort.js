import { useEffect, useState } from "react";
import { getErrorMessage } from "../config/errors";
import { getCohort } from "../services/cohort";

// Loads the students for the University and Recruiter dashboards.
// Returns { data, loading, error, retry }.
export function useCohort() {
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const [attempt, setAttempt] = useState(0);
  const key = `cohort:${attempt}`;

  useEffect(() => {
    let cancelled = false;

    getCohort()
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

  const current = result.key === key;
  return {
    data: current ? result.data : null,
    error: current ? result.error : "",
    loading: !current,
    retry: () => setAttempt((n) => n + 1),
  };
}
