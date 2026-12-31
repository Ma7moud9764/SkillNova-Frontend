import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import "../styles/settings.css";
import Badge from "../components/Badge";
import Field from "../components/Field";
import NotebookCard from "../components/NotebookCard";
import PasswordStrength from "../components/PasswordStrength";
import Toast from "../components/Toast";
import { IconFile } from "../components/Icons";
import { useApp } from "../context/AppContext";
import { trackName } from "../config/tracks";
import { useMotion, useTheme } from "../hooks/useTheme";
import {
  changePassword,
  deleteAccount,
  updateGithub,
  updateName,
} from "../services/auth";
import {
  clearAccountStorage,
  getSettings,
  saveSettings,
} from "../services/settings";
import {
  formatSize,
  isGithubProfileUrl,
  PASSWORD_MAX,
  PASSWORD_MIN,
  passwordStrength,
} from "../services/validation";

/* ---------------------------------------------------------------- tabs -- */

const ICONS = {
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </>
  ),
  data: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </>
  ),
  security: (
    <>
      <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  appearance: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 000 18z" fill="currentColor" />
    </>
  ),
  notifications: (
    <>
      <path d="M6 9a6 6 0 1112 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
      <path d="M10 20a2 2 0 004 0" />
    </>
  ),
  privacy: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 118 0v3" />
    </>
  ),
  danger: (
    <>
      <path d="M12 3L2 20h20z" />
      <path d="M12 10v4M12 17.5v.01" />
    </>
  ),
};

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "data", label: "Career & data" },
  { id: "security", label: "Security" },
  { id: "appearance", label: "Appearance" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy" },
  { id: "danger", label: "Delete account" },
];

function TabIcon({ name }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* ------------------------------------------------------------- helpers -- */

const initialsOf = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

const PASSWORD_ERRORS = {
  WRONG_PASSWORD: "Your current password is not correct.",
  SAME_PASSWORD: "Choose a password you have not used just now.",
};

/* ---------------------------------------------------- small components -- */

function Switch({ id, checked, onChange, label, description, disabled }) {
  return (
    <div className="st-switch-row">
      <div className="st-switch-text">
        <label htmlFor={id}>{label}</label>
        <p id={`${id}-desc`}>{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={`${id}-desc`}
        className="st-switch"
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <i />
      </button>
    </div>
  );
}

function PanelHead({ title, sub }) {
  return (
    <header className="st-panel__head">
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </header>
  );
}

// Small line under the switches: shows that a change is being saved, was
// saved, or could not be saved (no pop-up for every switch).
function SaveStatus({ status }) {
  const text =
    status === "saving"
      ? "Saving..."
      : status === "saved"
        ? "All changes saved."
        : status === "error"
          ? "Could not save. Please try again."
          : "";
  return (
    <p
      className={`st-status${status === "error" ? " is-error" : ""}`}
      role="status"
      aria-live="polite"
    >
      {text}
    </p>
  );
}

/* -------------------------------------------------------------- panels -- */

function ProfilePanel({ notify }) {
  const { user, updateUser } = useApp();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const dirty = name.trim() !== user.name;

  const save = async () => {
    if (!name.trim()) {
      setError("Full name is required.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const result = await updateName(user.email, name);
      updateUser({ name: result.name });
      setName(result.name);
      notify("success", "Your name has been updated.");
    } catch {
      notify("error", "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <NotebookCard rings={6}>
      <PanelHead
        title="Profile"
        sub="This is how you appear inside SkillNova."
      />

      <div className="st-profile">
        <span className="st-avatar st-avatar--lg" aria-hidden="true">
          {initialsOf(user.name)}
        </span>
        <div>
          <strong>{user.name}</strong>
          <p className="muted">{user.email}</p>
          <Badge tone="done">Student account</Badge>
        </div>
      </div>

      <form
        className="st-form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        noValidate
      >
        <Field
          id="st-name"
          label="Full name"
          value={name}
          onChange={setName}
          error={error}
          autoComplete="name"
          maxLength={80}
        />

        <div className="field">
          <label className="field__label" htmlFor="st-email">
            Email
          </label>
          <div className="field__control st-readonly">
            <input id="st-email" value={user.email} readOnly />
          </div>
        </div>

        <div className="st-actions">
          <button
            type="submit"
            className="btn btn--primary btn--small"
            disabled={!dirty || saving}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          <button
            type="button"
            className="btn btn--outline btn--small"
            disabled={!dirty || saving}
            onClick={() => {
              setName(user.name);
              setError("");
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </NotebookCard>
  );
}

function DataPanel({ notify }) {
  const { user, careerGoal, cv, githubUrl, update } = useApp();
  const [github, setGithub] = useState(githubUrl);
  const [githubError, setGithubError] = useState("");
  const dirty = github.trim() !== githubUrl;

  const saveGithub = () => {
    const value = github.trim();
    if (value && !isGithubProfileUrl(value)) {
      setGithubError("Use a profile link like https://github.com/username.");
      return;
    }
    setGithubError("");
    update({ githubUrl: value });
    updateGithub(user.email, value);
    setGithub(value);
    notify(
      "success",
      value
        ? "Your GitHub link has been saved."
        : "Your GitHub link has been removed.",
    );
  };

  const removeCv = () => {
    update({ cv: null });
    notify("success", "Your CV has been removed.");
  };

  return (
    <NotebookCard rings={7}>
      <PanelHead
        title="Career & data"
        sub="Your CV and GitHub link are optional. Not adding them never means you have no skills."
      />

      <div className="st-row">
        <div>
          <strong>Target career</strong>
          <p className="muted">
            {careerGoal ? trackName(careerGoal) : "No target career yet."}
          </p>
        </div>
        <Link to="/career-goal" className="link-btn">
          {careerGoal ? "Change" : "Set"}
        </Link>
      </div>

      <div className="st-row">
        <div>
          <strong>CV</strong>
          {cv ? (
            <p className="muted st-file">
              <IconFile width={16} height={16} /> {cv.name} ·{" "}
              {formatSize(cv.size)}
            </p>
          ) : (
            <p className="muted">No CV uploaded. It is optional.</p>
          )}
        </div>
        <div className="st-row__actions">
          <Link to="/career-goal" className="link-btn">
            {cv ? "Replace" : "Upload"}
          </Link>
          {cv && (
            <button
              type="button"
              className="link-btn link-btn--danger"
              onClick={removeCv}
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <form
        className="st-form st-form--tight"
        onSubmit={(e) => {
          e.preventDefault();
          saveGithub();
        }}
        noValidate
      >
        <Field
          id="st-github"
          label="GitHub URL (optional)"
          value={github}
          onChange={setGithub}
          placeholder="https://github.com/username"
          error={githubError}
        />
        <div className="st-actions">
          <button
            type="submit"
            className="btn btn--primary btn--small"
            disabled={!dirty}
          >
            Save GitHub link
          </button>
        </div>
      </form>
    </NotebookCard>
  );
}

const EMPTY_PASSWORDS = { current: "", next: "", confirm: "" };

function SecurityPanel({ notify }) {
  const { user } = useApp();
  const [form, setForm] = useState(EMPTY_PASSWORDS);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key) => (value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next = {};
    if (!form.current) next.current = "Enter your current password.";
    if (form.next.length < PASSWORD_MIN || form.next.length > PASSWORD_MAX) {
      next.next = `Use ${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`;
    } else if (passwordStrength(form.next) < 2) {
      next.next = "Create a strong password.";
    }
    if (!form.confirm) next.confirm = "Confirm your new password.";
    else if (form.confirm !== form.next)
      next.confirm = "Passwords do not match.";
    return next;
  };

  const submit = async () => {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await changePassword({
        email: user.email,
        currentPassword: form.current,
        newPassword: form.next,
      });
      setForm(EMPTY_PASSWORDS);
      notify("success", "Your password has been changed.");
    } catch (error) {
      if (error.message in PASSWORD_ERRORS) {
        setErrors({
          [error.message === "WRONG_PASSWORD" ? "current" : "next"]:
            PASSWORD_ERRORS[error.message],
        });
      } else {
        notify("error", "Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="st-stack">
      <NotebookCard rings={7}>
        <PanelHead
          title="Change password"
          sub="Use a password you do not use anywhere else."
        />
        <form
          className="st-form"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          noValidate
        >
          <Field
            id="st-current"
            label="Current password"
            type="password"
            value={form.current}
            onChange={set("current")}
            error={errors.current}
            autoComplete="current-password"
            maxLength={PASSWORD_MAX}
          />
          <Field
            id="st-new"
            label="New password"
            type="password"
            value={form.next}
            onChange={set("next")}
            error={errors.next}
            hint={`Use ${PASSWORD_MIN} to ${PASSWORD_MAX} characters with uppercase, lowercase, a number and a symbol.`}
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
          />
          <PasswordStrength value={form.next} />
          <Field
            id="st-confirm"
            label="Confirm new password"
            type="password"
            value={form.confirm}
            onChange={set("confirm")}
            error={errors.confirm}
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
          />
          <div className="st-actions">
            <button
              type="submit"
              className="btn btn--primary btn--small"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update password"}
            </button>
          </div>
        </form>
      </NotebookCard>
    </div>
  );
}

const THEME_CHOICES = [
  { id: "light", label: "Light", hint: "Warm paper look." },
  { id: "dark", label: "Dark", hint: "Easy on the eyes at night." },
  { id: "system", label: "System", hint: "Follows your device." },
];

function AppearancePanel() {
  const { preference, setPreference } = useTheme();
  const { motion, setMotion } = useMotion();

  return (
    <NotebookCard rings={6}>
      <PanelHead title="Appearance" sub="These choices stay in this browser." />

      <div className="st-group-label" id="st-theme-label">
        Theme
      </div>
      <div
        className="st-themes"
        role="radiogroup"
        aria-labelledby="st-theme-label"
      >
        {THEME_CHOICES.map((choice) => (
          <button
            key={choice.id}
            type="button"
            role="radio"
            aria-checked={preference === choice.id}
            className={`st-theme st-theme--${choice.id}${
              preference === choice.id ? " is-selected" : ""
            }`}
            onClick={() => setPreference(choice.id)}
          >
            <span className="st-theme__preview" aria-hidden="true">
              <i />
              <b />
              <b />
            </span>
            <strong>{choice.label}</strong>
            <small>{choice.hint}</small>
          </button>
        ))}
      </div>

      <Switch
        id="st-motion"
        checked={motion === "reduced"}
        onChange={(on) => setMotion(on ? "reduced" : "full")}
        label="Reduce motion"
        description="Turns off animations and transitions across the app."
      />
    </NotebookCard>
  );
}

const NOTIFICATION_OPTIONS = [
  {
    key: "roadmap_reminders",
    label: "Roadmap reminders",
    description: "A nudge when you have not made progress on your roadmap.",
  },
  {
    key: "new_matches",
    label: "New career matches",
    description: "Tell me when my skills match a new career.",
  },
  {
    key: "weekly_summary",
    label: "Weekly progress summary",
    description: "One short email each week with what changed.",
  },
  {
    key: "product_updates",
    label: "Product updates",
    description: "News about new SkillNova features.",
  },
];

function PrefsState({ prefs, loadError, retry, children }) {
  if (loadError) {
    return (
      <div className="st-empty" role="alert">
        <p>Could not load your settings.</p>
        <button
          type="button"
          className="btn btn--outline btn--small"
          onClick={retry}
        >
          Try again
        </button>
      </div>
    );
  }
  if (!prefs) {
    return (
      <p className="muted" aria-busy="true">
        Loading your settings...
      </p>
    );
  }
  return children;
}

function NotificationsPanel({ prefs, loadError, retry, change, status }) {
  return (
    <NotebookCard rings={6}>
      <PanelHead
        title="Notifications"
        sub="Choose what SkillNova may email you. Changes save by themselves."
      />
      <PrefsState prefs={prefs} loadError={loadError} retry={retry}>
        {NOTIFICATION_OPTIONS.map((option) => (
          <Switch
            key={option.key}
            id={`st-n-${option.key}`}
            checked={prefs?.notifications[option.key]}
            onChange={(on) => change("notifications", option.key, on)}
            label={option.label}
            description={option.description}
          />
        ))}
        <SaveStatus status={status} />
        <p className="muted st-note">
          Your choices are saved now. Emails will start when the real backend is
          connected.
        </p>
      </PrefsState>
    </NotebookCard>
  );
}

function PrivacyPanel({ prefs, loadError, retry, change, status }) {
  return (
    <NotebookCard rings={5}>
      <PanelHead
        title="Privacy"
        sub="Nothing is shared until you turn it on."
      />
      <PrefsState prefs={prefs} loadError={loadError} retry={retry}>
        <Switch
          id="st-p-recruiters"
          checked={prefs?.privacy.visible_to_recruiters}
          onChange={(on) => change("privacy", "visible_to_recruiters", on)}
          label="Visible to recruiters"
          description="Let recruiters find your profile when they search."
        />
        <Switch
          id="st-p-university"
          checked={prefs?.privacy.share_with_university}
          onChange={(on) => change("privacy", "share_with_university", on)}
          label="Share my progress with my university"
          description="Include you in your university's overview."
        />
        <SaveStatus status={status} />
        <p className="muted st-note">
          Your choices are saved now. They will take effect when the real
          backend is connected.
        </p>
      </PrefsState>
    </NotebookCard>
  );
}

function DangerPanel() {
  const { user, clearAccountData } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleDelete = async () => {
    setFailed(false);
    setDeleting(true);
    try {
      await deleteAccount(user.email);
    } catch {
      setFailed(true);
      setDeleting(false);
      return;
    }
    clearAccountStorage(user.email);
    try {
      // Login shows this once (the route guard moves the student to Login by
      // itself, so a message in the navigation state would be lost).
      sessionStorage.setItem("skillnova.flash.v1", "accountDeleted");
    } catch {
      // the message is only a courtesy
    }
    // Removes the saved data and signs out.
    clearAccountData();
    navigate("/login", { replace: true });
  };

  return (
    <NotebookCard rings={6} className="st-danger">
      <PanelHead title="Delete account" />
      <p className="muted">
        This permanently removes your account and everything saved with it: your
        target career, CV, GitHub link, roadmap progress and settings. It cannot
        be undone.
      </p>

      {!open ? (
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => setOpen(true)}
        >
          Delete my account
        </button>
      ) : (
        <div
          className="st-confirm"
          role="alertdialog"
          aria-label="Confirm account deletion"
          onKeyDown={(e) => {
            if (e.key === "Escape" && !deleting) setOpen(false);
          }}
        >
          <strong>Are you sure you want to delete your account?</strong>
          {failed && (
            <p className="field__note is-error" role="alert">
              Something went wrong. Please try again.
            </p>
          )}
          <div className="st-actions">
            <button
              type="button"
              className="btn btn--outline btn--small"
              onClick={() => setOpen(false)}
              disabled={deleting}
              autoFocus
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--danger btn--small"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      )}
    </NotebookCard>
  );
}

/* ---------------------------------------------------------------- page -- */

function Settings() {
  const { user } = useApp();
  const [params, setParams] = useSearchParams();
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);
  const notify = useCallback(
    (type, message) =>
      setToast({
        type,
        title: type === "error" ? "Error" : "Success!",
        message,
      }),
    [],
  );

  // Notification and privacy choices (loaded once, saved on every switch).
  const [prefs, setPrefs] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const email = user.email;

  useEffect(() => {
    let cancelled = false;
    getSettings(email)
      .then((loaded) => {
        if (!cancelled) {
          setPrefs(loaded);
          setLoadError(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [email, attempt]);

  const retry = () => {
    setLoadError(false);
    setAttempt((n) => n + 1);
  };

  // Each switch saves by itself. Only that switch is put back if saving fails,
  // and a switch that is still saving ignores a second click.
  const [saving, setSaving] = useState([]);
  const [status, setStatus] = useState("idle");
  const change = async (group, key, value) => {
    const id = `${group}.${key}`;
    if (saving.includes(id)) return;
    const previous = prefs[group][key];
    const put = (next) =>
      setPrefs((prev) => ({
        ...prev,
        [group]: { ...prev[group], [key]: next },
      }));
    put(value);
    setSaving((list) => [...list, id]);
    setStatus("saving");
    try {
      await saveSettings(email, group, { [key]: value });
      setStatus("saved");
    } catch {
      put(previous);
      setStatus("error");
    } finally {
      setSaving((list) => list.filter((item) => item !== id));
    }
  };

  const requested = params.get("tab");
  const tab = TABS.some((t) => t.id === requested) ? requested : "profile";
  const go = (id) => setParams({ tab: id }, { replace: true });

  // On a phone the section list scrolls sideways: keep the open one in view.
  useEffect(() => {
    document
      .getElementById(`st-tab-${tab}`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [tab]);

  // Arrow keys move between tabs, like any tab list.
  const onTabKey = (event) => {
    const index = TABS.findIndex((t) => t.id === tab);
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length].id;
    go(next);
    document.getElementById(`st-tab-${next}`)?.focus();
  };

  const prefsProps = { prefs, loadError, retry, change, status };

  // Every panel stays mounted (only the open one is visible), so a half-typed
  // name or GitHub link is still there when the student comes back to the tab.
  const panels = {
    profile: <ProfilePanel notify={notify} />,
    data: <DataPanel notify={notify} />,
    security: <SecurityPanel notify={notify} />,
    appearance: <AppearancePanel />,
    notifications: <NotificationsPanel {...prefsProps} />,
    privacy: <PrivacyPanel {...prefsProps} />,
    danger: <DangerPanel />,
  };

  return (
    <>
      <div className="page page--wide st">
        <header className="page-head">
          <div>
            <h1 className="page-title">
              Settings
              <span className="scribble scribble--title" aria-hidden="true" />
            </h1>
            <p className="page-sub">
              Manage your profile, security, look and privacy.
            </p>
          </div>
        </header>

        <div className="st-layout">
          <aside className="st-side">
            <div
              className="st-tabs"
              role="tablist"
              aria-label="Settings sections"
              aria-orientation="vertical"
              onKeyDown={onTabKey}
            >
              {TABS.map((item) => (
                <button
                  key={item.id}
                  id={`st-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  aria-controls={`st-panel-${item.id}`}
                  tabIndex={tab === item.id ? 0 : -1}
                  className={`st-tab${tab === item.id ? " is-active" : ""}${
                    item.id === "danger" ? " st-tab--danger" : ""
                  }`}
                  onClick={() => go(item.id)}
                >
                  <TabIcon name={item.id} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="st-panels">
            {TABS.map((item) => (
              <div
                key={item.id}
                className="st-panel"
                id={`st-panel-${item.id}`}
                role="tabpanel"
                aria-labelledby={`st-tab-${item.id}`}
                hidden={tab !== item.id}
              >
                {panels[item.id]}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}

export default Settings;
