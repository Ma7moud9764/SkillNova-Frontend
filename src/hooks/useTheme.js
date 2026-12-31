import { useSyncExternalStore } from "react";

const THEME_KEY = "skillnova.theme.v1";
const MOTION_KEY = "skillnova.motion.v1";

// Appearance preferences, kept in this browser only.
//   theme preference: "light" (default) | "dark" | "system"
//   motion preference: "full" (default) | "reduced"
// Every component that calls useTheme() shares the same value, so the sidebar
// switch and the Settings page always agree.

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The choice still applies for this visit when storage is blocked.
  }
}

export function readTheme() {
  const saved = read(THEME_KEY);
  return saved === "dark" || saved === "system" ? saved : "light";
}

export function readMotion() {
  return read(MOTION_KEY) === "reduced" ? "reduced" : "full";
}

const systemQuery = () =>
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

// "system" follows the device; the other two are used as they are.
export function resolveTheme(preference) {
  if (preference === "system") return systemQuery()?.matches ? "dark" : "light";
  return preference;
}

export function applyTheme(preference) {
  document.documentElement.dataset.theme = resolveTheme(preference);
}

export function applyMotion(preference) {
  document.documentElement.dataset.motion = preference;
}

// ---- Small shared store ----
let themePref = readTheme();
let motionPref = readMotion();
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());

function subscribe(fn) {
  listeners.add(fn);
  // When the preference is "system" and the device switches between light and
  // dark, the page follows.
  const query = systemQuery();
  const onSystem = () => {
    if (themePref === "system") {
      applyTheme("system");
      emit();
    }
  };
  query?.addEventListener?.("change", onSystem);
  return () => {
    listeners.delete(fn);
    query?.removeEventListener?.("change", onSystem);
  };
}

function setThemePreference(next) {
  themePref = next;
  write(THEME_KEY, next);
  applyTheme(next);
  emit();
}

function setMotionPreference(next) {
  motionPref = next;
  write(MOTION_KEY, next);
  applyMotion(next);
  emit();
}

export function useTheme() {
  const preference = useSyncExternalStore(subscribe, () => themePref);
  // The theme that is on screen right now (never "system").
  const theme = resolveTheme(preference);

  return {
    preference,
    theme,
    setPreference: setThemePreference,
    // Used by the sidebar switch: flips what is on screen right now.
    toggle: () => setThemePreference(theme === "dark" ? "light" : "dark"),
  };
}

export function useMotion() {
  const motion = useSyncExternalStore(subscribe, () => motionPref);
  return { motion, setMotion: setMotionPreference };
}