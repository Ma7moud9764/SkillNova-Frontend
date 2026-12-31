// Mock API client for Career Matches. The pages only call getMatches();
// when the backend is ready, replace its body with a real request.
import matchesSample from "../mocks/matches.json";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Returns the matches object (matches.json v1.1), best match first.
export async function getMatches() {
  await wait(300);
  return {
    ...matchesSample,
    matches: [...matchesSample.matches].sort((a, b) => a.rank - b.rank),
  };
}
