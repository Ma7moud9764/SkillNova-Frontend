import { useEffect, useState } from "react";
import { resolvePlatformNotice } from "../config/roadmap";
import {
  checkPlatformProfile,
  getPlatformUsername,
  recommendPlatform,
} from "../services/platforms";

export function usePlatformNotice(topTrackId) {
  const [result, setResult] = useState({ key: null, notice: null });
  const key = topTrackId ?? null;

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;

    resolvePlatformNotice({
      platform: recommendPlatform(key),
      username: getPlatformUsername(),
      check: checkPlatformProfile,
    }).then((notice) => {
      if (!cancelled) setResult({ key, notice });
    });

    return () => {
      cancelled = true;
    };
  }, [key]);

  return result.key === key ? result.notice : null;
}
