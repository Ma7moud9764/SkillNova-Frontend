// CV upload. The checks mirror the server rules so the student gets the
// same answer before and after the backend is connected.
import {
  ACCEPTED_EXTENSIONS,
  MAX_FILE_BYTES,
  MAX_FILE_MB,
} from "../config/app";
import { ApiError } from "../config/errors";
import { sniffFileType } from "./validation";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const extensionOf = (name) => {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
};

// Throws ApiError INVALID_FILE_TYPE (415) or FILE_TOO_LARGE (413).
export async function validateCvFile(file) {
  const extension = extensionOf(file.name);
  const wrongType = () =>
    new ApiError("INVALID_FILE_TYPE", {
      allowed: ACCEPTED_EXTENSIONS.map((e) => e.slice(1)),
    });

  if (!ACCEPTED_EXTENSIONS.includes(extension)) throw wrongType();

  const kind = await sniffFileType(file);
  const contentMatches = extension === ".pdf" ? kind === "pdf" : kind === "zip";
  if (!contentMatches) throw wrongType();

  if (file.size > MAX_FILE_BYTES) {
    throw new ApiError("FILE_TOO_LARGE", { max_mb: MAX_FILE_MB });
  }
}

// Mock of the upload endpoint: 201 with a cv_id. Only metadata is kept.
export async function uploadCv(file) {
  await wait(500);
  return { cv_id: `cv-${Date.now()}`, name: file.name, size: file.size };
}
