// Mock settings service: notification and privacy choices, kept per account.
// The AI contract does not define these, so the keys and the wording of the
// options are ours. The real backend will need endpoints for them (for
// example GET/PATCH /me/settings). The pages only use these two functions.

const KEY = "skillnova.settings.v1";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const DEFAULT_SETTINGS = {
  notifications: {
    roadmap_reminders: true,
    new_matches: true,
    weekly_summary: false,
    product_updates: false,
  },
  // Privacy first: nothing is shared until the student turns it on.
  privacy: {
    visible_to_recruiters: false,
    share_with_university: false,
  },
};

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

const merge = (saved) => ({
  notifications: {
    ...DEFAULT_SETTINGS.notifications,
    ...(saved?.notifications ?? {}),
  },
  privacy: { ...DEFAULT_SETTINGS.privacy, ...(saved?.privacy ?? {}) },
});

const keyOf = (email) => email.trim().toLowerCase();

export async function getSettings(email) {
  await wait(250);
  return merge(readAll()[keyOf(email)]);
}

// Saves one group ("notifications" or "privacy") and returns everything.
export async function saveSettings(email, group, patch) {
  await wait(250);
  const all = readAll();
  const next = merge(all[keyOf(email)]);
  next[group] = { ...next[group], ...patch };
  all[keyOf(email)] = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // storage unavailable: the choice is not remembered
  }
  return next;
}

// These two keys belong to other parts of the app (the Roadmap progress hook
// and the password-reset service). They are named here so that "Download my
// data" and "Delete account" cover everything saved for the account.
const ROADMAP_KEY = "skillnova.roadmap.v1";
const RESETS_KEY = "skillnova.resets.v1";

function readKey(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

function writeKey(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

// Used when the account is deleted: removes everything saved for it in this
// browser (settings, roadmap progress and any pending reset links).
export function clearAccountStorage(email) {
  const settings = readAll();
  delete settings[keyOf(email)];
  writeKey(KEY, settings);

  const progress = readKey(ROADMAP_KEY);
  delete progress[email];
  writeKey(ROADMAP_KEY, progress);

  const resets = readKey(RESETS_KEY);
  Object.keys(resets).forEach((token) => {
    if (resets[token]?.email === keyOf(email)) delete resets[token];
  });
  writeKey(RESETS_KEY, resets);
}
