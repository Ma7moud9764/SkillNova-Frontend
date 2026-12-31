import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

// Per-account storage:
//  - SESSION_KEY: who is signed in ({ user })
//  - DATA_KEY: { [email]: { careerGoal, cv, githubUrl } }, one entry per account
//  - OLD_KEY: the old single-state key, migrated once and then removed
const SESSION_KEY = "skillnova.session.v1";
const DATA_KEY = "skillnova.userdata.v1";
const OLD_KEY = "skillnova.state.v1";

const emptyData = {
  careerGoal: null, // track id
  cv: null, // { name, size } (metadata only)
  githubUrl: "",
};

// Keeps only the known keys (drops leftovers such as the old manualSkills).
const pick = (raw) => ({
  careerGoal: raw?.careerGoal ?? null,
  cv: raw?.cv ?? null,
  githubUrl: raw?.githubUrl ?? "",
});

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable: the app still works for this session
  }
}

function load() {
  const allData = readJson(DATA_KEY, {});
  let user = readJson(SESSION_KEY, {}).user ?? null;

  // One-time migration of the old shared state to its owner's account.
  const old = readJson(OLD_KEY, null);
  if (old) {
    if (old.user?.email && !allData[old.user.email]) {
      allData[old.user.email] = pick(old);
      writeJson(DATA_KEY, allData);
      user = user ?? old.user;
      writeJson(SESSION_KEY, { user });
    }
    try {
      localStorage.removeItem(OLD_KEY);
    } catch {
      // ignore
    }
  }

  return { user, allData };
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(load);

  const update = useCallback((patch) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const email = prev.user.email;
      const data = pick({ ...pick(prev.allData[email]), ...patch });
      const allData = { ...prev.allData, [email]: data };
      writeJson(DATA_KEY, allData);
      return { ...prev, allData };
    });
  }, []);

  const signIn = useCallback((user, extra = {}) => {
    setState((prev) => {
      const stored = pick(prev.allData[user.email]);
      const data = {
        ...stored,
        githubUrl: extra.githubUrl ?? stored.githubUrl,
      };
      const allData = { ...prev.allData, [user.email]: data };
      writeJson(DATA_KEY, allData);
      writeJson(SESSION_KEY, { user });
      return { user, allData };
    });
  }, []);

  // Settings: change the name shown in the app (the session keeps it too).
  const updateUser = useCallback((patch) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const user = { ...prev.user, ...patch };
      writeJson(SESSION_KEY, { user });
      return { ...prev, user };
    });
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => {
      writeJson(SESSION_KEY, { user: null });
      return { ...prev, user: null };
    });
  }, []);

  // Used when the account is deleted: removes its saved data and signs out.
  const clearAccountData = useCallback(() => {
    setState((prev) => {
      const allData = { ...prev.allData };
      if (prev.user) delete allData[prev.user.email];
      writeJson(DATA_KEY, allData);
      writeJson(SESSION_KEY, { user: null });
      return { user: null, allData };
    });
  }, []);

  const value = useMemo(() => {
    const data = state.user ? pick(state.allData[state.user.email]) : emptyData;
    return {
      user: state.user,
      ...data,
      signIn,
      signOut,
      update,
      updateUser,
      clearAccountData,
    };
  }, [state, signIn, signOut, update, updateUser, clearAccountData]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Hook and provider live in one file on purpose; moving the hook would
// change the import in every page.
// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
