// The 9 approved tracks from the AI team's contract (errors.json
// UNKNOWN_TRACK.allowed, with the track_id from platforms.json).
// The student can only pick from this list, and the full name is always
// shown (never an abbreviation).
export const TRACKS = [
  { id: "backend_development", name: "Backend Development" },
  { id: "cybersecurity", name: "Cybersecurity" },
  { id: "data_analysis_bi", name: "Data Analysis & Business Intelligence" },
  { id: "data_engineering", name: "Data Engineering" },
  { id: "data_science_ml", name: "Data Science & Machine Learning" },
  { id: "devops_cloud", name: "DevOps & Cloud" },
  { id: "frontend_development", name: "Frontend Development" },
  { id: "full_stack_development", name: "Full Stack Development" },
  { id: "software_engineering", name: "Software Engineering" },
];

// Older ids that were saved in the browser before the official list was
// adopted. They are translated on read, so nothing saved is lost.
const LEGACY_IDS = {
  frontend_developer: "frontend_development",
  backend_developer: "backend_development",
  data_analyst: "data_analysis_bi",
  cyber: "cybersecurity",
  bi: "data_analysis_bi",
  de: "data_engineering",
  ds: "data_science_ml",
  ml: "data_science_ml",
  devops: "devops_cloud",
  fe: "frontend_development",
  be: "backend_development",
  fs: "full_stack_development",
  se: "software_engineering",
};

// Returns the official track_id for any saved id, or null if unknown.
export const normalizeTrackId = (id) => {
  const official = LEGACY_IDS[id] ?? id;
  return TRACKS.some((t) => t.id === official) ? official : null;
};

export const trackName = (id) =>
  TRACKS.find((t) => t.id === normalizeTrackId(id))?.name ?? null;
