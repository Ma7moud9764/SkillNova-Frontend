// App-wide constants.

// errors.json (v1.2) from the AI team: FILE_TOO_LARGE max_mb is 10.
// The Figma design says 5 MB, the contract wins.
export const MAX_FILE_MB = 10;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
export const ACCEPTED_EXTENSIONS = [".pdf", ".docx"];

// The track list moved to config/tracks.js (9 approved tracks).
export { TRACKS } from "./tracks";
