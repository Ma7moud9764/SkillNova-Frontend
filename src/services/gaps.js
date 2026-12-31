// Mock API client for Skill Gaps. The pages only call getGaps(); when the
// backend is ready, replace its body with a real request.
import dataScienceGaps from "../mocks/gaps.json";
import backendGaps from "../mocks/roadmap/gaps/backend_development.json";
import cyberGaps from "../mocks/roadmap/gaps/cybersecurity.json";
import devopsGaps from "../mocks/roadmap/gaps/devops_cloud.json";
import frontendGaps from "../mocks/roadmap/gaps/frontend_development.json";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// One gaps file per track, all from the AI team.
const BY_TRACK = {
  data_science_ml: dataScienceGaps,
  backend_development: backendGaps,
  cybersecurity: cyberGaps,
  devops_cloud: devopsGaps,
  frontend_development: frontendGaps,
};

// Returns the gaps object for a track, best priority first, or null when
// there is no gap data for that track yet. Nothing is invented.
export async function getGaps(trackId) {
  await wait(300);
  const sample = BY_TRACK[trackId];
  if (!sample) return null;
  return {
    ...sample,
    total_gaps: sample.total_gaps ?? sample.gaps.length,
    gaps: [...sample.gaps].sort(
      (a, b) => (a.priority ?? 0) - (b.priority ?? 0),
    ),
  };
}
