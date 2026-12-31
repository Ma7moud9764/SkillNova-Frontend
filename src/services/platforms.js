import platformsData from "../mocks/platforms.json";
import { ApiError } from "../config/errors";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const devParam = (name) =>
  import.meta.env.DEV
    ? new URLSearchParams(window.location.search).get(name)
    : null;

export function recommendPlatform(trackId) {
  const suggestion = platformsData.suggested_first_platform_by_track?.[trackId];
  const platform = platformsData.platforms.find(
    (item) => item.platform_id === suggestion?.platform_id,
  );
  return platform && platform.free ? platform : null;
}

export function getPlatformUsername() {
  return devParam("platformUser") ?? "";
}

export async function checkPlatformProfile(platformId) {
  await wait(300);
  const simulation = devParam("platformCheck");
  if (simulation === "404") {
    throw new ApiError("PLATFORM_PROFILE_NOT_FOUND", {
      platform_id: platformId,
    });
  }
  if (simulation === "network") {
    throw new TypeError("Network request failed");
  }
  return { found: true };
}
