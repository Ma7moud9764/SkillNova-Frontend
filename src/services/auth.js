// Mock auth service. Swap the bodies for real API calls later;
// the pages only depend on these functions.
import { isEmail } from "./validation";

const ACCOUNTS_KEY = "skillnova.accounts.v1";
const RESETS_KEY = "skillnova.resets.v1";
const RESET_MINUTES = 15;

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable: the data will not be remembered
  }
}

const readAccounts = () => readJson(ACCOUNTS_KEY);
const writeAccounts = (accounts) => writeJson(ACCOUNTS_KEY, accounts);
const emailKey = (email) => email.trim().toLowerCase();

// Mock only: the password is stored as a SHA-256 hash, never as plain text.
// The real backend will do this properly on the server.
async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

// ---- Demo accounts for the University and Recruiter dashboards (mock) ----
// Mock only: the real backend returns `role` for every account. Until then
// these two fixed accounts open the other dashboards. Normal registration
// always creates a student.
export const DEMO_PASSWORD = "Demo@12345";
const DEMO_ACCOUNTS = {
  "university@skillnova.demo": { name: "University Admin", role: "university" },
  "recruiter@skillnova.demo": { name: "Recruiter Demo", role: "recruiter" },
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function login({ email, password }) {
  await wait(400);
  if (!isEmail(email) || password.length < 8) {
    throw new Error("INVALID_CREDENTIALS");
  }
  const demo = DEMO_ACCOUNTS[emailKey(email)];
  if (demo && password === DEMO_PASSWORD) {
    return {
      user: { name: demo.name, email: emailKey(email), role: demo.role },
      githubUrl: "",
    };
  }
  // Only a registered account with the same password can log in.
  const saved = readAccounts()[emailKey(email)];
  if (!saved || saved.passwordHash !== (await hashPassword(password))) {
    throw new Error("INVALID_CREDENTIALS");
  }
  return {
    user: { name: saved.name, email: emailKey(email), role: "student" },
    githubUrl: saved.githubUrl,
  };
}

export async function register({ fullName, email, password, githubUrl }) {
  await wait(400);
  const accounts = readAccounts();
  // Emails are stored in lowercase, so one email can only own one account.
  if (accounts[emailKey(email)]) throw new Error("EMAIL_TAKEN");
  accounts[emailKey(email)] = {
    name: fullName.trim(),
    passwordHash: await hashPassword(password),
    githubUrl: githubUrl.trim(),
  };
  writeAccounts(accounts);
  // The student is NOT signed in here: Register sends them to Login.
  return { email: emailKey(email) };
}

// ---- Forgot password (mock) ----
// The real backend emails a one-time link, and the link is the proof that the
// person owns the email. Here the same flow is simulated with a token kept in
// localStorage (valid for 15 minutes, one use). No real email is sent.

// Step 1: ask for a reset link. Returns { token } for a registered email and
// { token: null } otherwise; the page shows the same message in both cases.
export async function requestPasswordReset(email) {
  await wait(400);
  if (!readAccounts()[emailKey(email)]) return { token: null };
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  const resets = readJson(RESETS_KEY);
  resets[token] = {
    email: emailKey(email),
    expires: Date.now() + RESET_MINUTES * 60 * 1000,
  };
  writeJson(RESETS_KEY, resets);
  return { token };
}

// Returns the email the link belongs to, or null if it is wrong or expired.
export function verifyResetToken(token) {
  const entry = token ? readJson(RESETS_KEY)[token] : null;
  return entry && entry.expires > Date.now() ? entry.email : null;
}

// Step 2: set the new password with the link's token (one use only).
export async function resetPassword({ token, password }) {
  await wait(400);
  const email = verifyResetToken(token);
  if (!email) throw new Error("INVALID_RESET_LINK");
  const accounts = readAccounts();
  if (accounts[email]) {
    accounts[email].passwordHash = await hashPassword(password);
    writeAccounts(accounts);
  }
  const resets = readJson(RESETS_KEY);
  delete resets[token];
  writeJson(RESETS_KEY, resets);
}

// Settings: keep the saved account in step with the GitHub link.
export function updateGithub(email, githubUrl) {
  const accounts = readAccounts();
  const key = emailKey(email);
  if (!accounts[key]) return;
  accounts[key].githubUrl = githubUrl;
  writeAccounts(accounts);
}

// Settings: change the display name.
export async function updateName(email, name) {
  await wait(300);
  const accounts = readAccounts();
  const key = emailKey(email);
  if (!accounts[key]) throw new Error("ACCOUNT_NOT_FOUND");
  accounts[key].name = name.trim();
  writeAccounts(accounts);
  return { name: accounts[key].name };
}

// Settings: change the password. The current password must be right.
// Throws WRONG_PASSWORD or SAME_PASSWORD.
export async function changePassword({ email, currentPassword, newPassword }) {
  await wait(400);
  const accounts = readAccounts();
  const key = emailKey(email);
  if (!accounts[key]) throw new Error("ACCOUNT_NOT_FOUND");
  if (accounts[key].passwordHash !== (await hashPassword(currentPassword))) {
    throw new Error("WRONG_PASSWORD");
  }
  const nextHash = await hashPassword(newPassword);
  if (nextHash === accounts[key].passwordHash) {
    throw new Error("SAME_PASSWORD");
  }
  accounts[key].passwordHash = nextHash;
  writeAccounts(accounts);
}

// Settings: delete the account for good.
export async function deleteAccount(email) {
  await wait(400);
  const accounts = readAccounts();
  delete accounts[emailKey(email)];
  writeAccounts(accounts);
}

