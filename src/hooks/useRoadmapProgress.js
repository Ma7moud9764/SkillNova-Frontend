import { useCallback, useMemo, useState } from "react";

const KEY = "skillnova.roadmap.v1";

function readAll() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

function writeAll(value) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    return;
  }
}

function pickSaved(all, email, trackId) {
  const list = all?.[email]?.[trackId]?.completed;
  return Array.isArray(list)
    ? list.filter((id) => typeof id === "string")
    : null;
}

export function useRoadmapProgress(email, trackId, initial) {
  const [all, setAll] = useState(readAll);
  const enabled = Boolean(email && trackId);
  const saved = useMemo(
    () => (enabled ? pickSaved(all, email, trackId) : null),
    [enabled, all, email, trackId],
  );
  const completed = saved ?? initial;

  const write = useCallback(
    (next) => {
      if (!enabled) return;
      setAll((prev) => {
        const owner = { ...(prev[email] ?? {}) };
        if (next) owner[trackId] = { completed: next };
        else delete owner[trackId];
        const merged = { ...prev, [email]: owner };
        if (!Object.keys(owner).length) delete merged[email];
        writeAll(merged);
        return merged;
      });
    },
    [enabled, email, trackId],
  );

  const toggle = useCallback(
    (skillId) => {
      write(
        completed.includes(skillId)
          ? completed.filter((id) => id !== skillId)
          : [...completed, skillId],
      );
    },
    [completed, write],
  );

  const clear = useCallback(() => write(null), [write]);

  return { completed, hasSaved: saved !== null, toggle, clear };
}
