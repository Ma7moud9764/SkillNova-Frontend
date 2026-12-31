// Error and warning catalog copied from errors.json (v1.2).
// One code maps to exactly one message, so the UI never invents its own.

export class ApiError extends Error {
  constructor(code, details = null) {
    super(code);
    this.name = "ApiError";
    this.code = code;
    this.details = details;
  }
}

export const ERROR_MESSAGES = {
  MISSING_LEARNING_GOAL:
    "Choose a track or a skill to build your learning path.",
  UNKNOWN_TRACK: "The requested track does not exist.",
  UNAUTHORIZED: "Authentication is required to access this resource.",
  FORBIDDEN: "You do not have permission to access this resource.",
  NOT_FOUND: "The requested resource was not found.",
  PLATFORM_PROFILE_NOT_FOUND: "No profile found for this username.",
  CONFLICT: "A roadmap for this goal already exists.",
  LENGTH_REQUIRED:
    "The Content-Length header is required for requests with a body.",
  FILE_TOO_LARGE: "The uploaded file exceeds the size limit.",
  INVALID_FILE_TYPE: "Only PDF and DOCX files are supported.",
  UNPROCESSABLE_ENTITY: "The request content could not be processed.",
  CV_PARSE_FAILED: "Could not read text from the uploaded CV.",
  TOO_MANY_REQUESTS: "Too many requests. Please try again later.",
  INTERNAL_ERROR: "Something went wrong. Please try again.",
};

// Turns any error (ApiError or unexpected) into the text shown to the student.
export function getErrorMessage(error) {
  const code = error?.code in ERROR_MESSAGES ? error.code : "INTERNAL_ERROR";
  const details = error?.details;
  let message = ERROR_MESSAGES[code];

  if (code === "FILE_TOO_LARGE" && details?.max_mb) {
    message += ` The maximum size is ${details.max_mb} MB.`;
  }
  if (code === "TOO_MANY_REQUESTS" && details?.retry_after_seconds) {
    message += ` Try again in ${details.retry_after_seconds} seconds.`;
  }
  return message;
}

/* ---------- Warnings (optional inputs never block the student) ---------- */
export const WARNING_CATALOG = {
  NO_CV_OR_GITHUB: {
    level: "info",
    message:
      "No CV or GitHub data was provided. Your learning path is based on your selected goal only; add a CV or GitHub link to personalize it.",
  },
  CV_NO_SKILLS_FOUND: {
    level: "warning",
    message:
      "No technical skills could be extracted from the CV, so your skills were not assessed.",
  },
  CV_UNREADABLE: {
    level: "warning",
    message:
      "The CV could not be read, so it was ignored. The learning path is based on your selected goal.",
  },
  GITHUB_NO_DATA: {
    level: "warning",
    message: "No usable public GitHub data was found, so GitHub was ignored.",
  },
  GITHUB_PROFILE_NOT_FOUND: {
    level: "warning",
    message: "The GitHub profile was not found, so GitHub was ignored.",
  },
};

// `provided` = the student gave a CV or a GitHub link.
// `backend` = the `warnings` array that comes back with the analysis.
export function buildWarnings({ provided, backend = [] }) {
  const list = provided ? backend : [{ code: "NO_CV_OR_GITHUB" }];
  return list
    .filter((warning) => warning.code in WARNING_CATALOG)
    .map((warning) => ({
      code: warning.code,
      level: warning.level ?? WARNING_CATALOG[warning.code].level,
      message: warning.message ?? WARNING_CATALOG[warning.code].message,
    }));
}
