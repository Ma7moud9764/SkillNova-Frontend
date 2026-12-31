// Mock API client for the skill profile. The pages only call
// getSkillProfile(); when the backend is ready, replace its body with a
// real request and nothing else changes.
import { ApiError } from "../config/errors";
import contractSample from "../mocks/skill_profile.json";
import { TRACK_PREVIEWS, TRACK_TO_PREVIEW } from "../mocks/trackPreviews";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Returns a skill_profile object for a track id.
// Throws ApiError UNKNOWN_TRACK.
export async function getSkillProfile(trackId) {
  await wait(300);

  const previewKey = TRACK_TO_PREVIEW[trackId];
  if (!previewKey) throw new ApiError("UNKNOWN_TRACK");

  // The real contract sample (skill_profile.json v1.1, student demo-001).
  if (previewKey === "contract_sample") return contractSample;

  const preview = TRACK_PREVIEWS[previewKey];
  return {
    schema_version: "v1.1",
    student_id: null,
    assessment_mode: preview.mode,
    warnings: [],
    skills: preview.skills,
  };
}
