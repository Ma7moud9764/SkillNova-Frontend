export const RESOURCE_TYPE_LABELS = {
  course: "Course",
  roadmap: "Roadmap",
  docs: "Docs",
  video: "Video",
  practice: "Practice",
};

export const PROVIDER_NAMES = {
  roadmap_sh: "roadmap.sh",
};

export const FREE_STATUS_LABELS = {
  free: "Free",
  conditional: "Free with conditions",
  partial: "Partly free",
  unverified: "Not verified",
};

export function freeResourcesFor(step, resourceById) {
  return (step?.resource_ids ?? [])
    .map((id) => resourceById?.[id])
    .filter((resource) => resource && resource.free === true);
}

export function isPlatformNotFound(error) {
  return error?.code === "PLATFORM_PROFILE_NOT_FOUND";
}

export async function resolvePlatformNotice({ platform, username, check }) {
  if (!platform) return null;
  if (!String(username ?? "").trim()) return { reason: "empty", platform };
  try {
    await check(platform.platform_id, username);
    return null;
  } catch (error) {
    return isPlatformNotFound(error) ? { reason: "not_found", platform } : null;
  }
}
