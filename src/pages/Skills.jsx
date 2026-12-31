import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card";
import SkillBox from "../components/SkillBox";
import TargetChip from "../components/TargetChip";
import { useApp } from "../context/AppContext";
import { useSkillProfile } from "../hooks/useSkillProfile";
import { buildWarnings } from "../config/errors";
import { normalizeTrackId } from "../config/tracks";
import { CATEGORY_LABELS, LEVEL_RANK, MODE_LABELS } from "../config/skills";
import "../styles/skills.css";

// Centered confirmation window for Clear Results.
// Escape or a click on the dark background cancels. Focus starts on Cancel
// so a stray Enter never confirms.
function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  const cancelButton = useRef(null);
  const latestCancel = useRef(onCancel);

  useEffect(() => {
    latestCancel.current = onCancel;
  });

  useEffect(() => {
    cancelButton.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") latestCancel.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Rendered on document.body so it is always centered on the screen,
  // whatever the page layout around it looks like.
  return createPortal(
    <div
      className="dialog-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-message"
      >
        <h2 id="dialog-title" className="dialog__title">
          {title}
        </h2>
        <p id="dialog-message" className="dialog__message">
          {message}
        </p>
        <div className="dialog__actions">
          <button
            ref={cancelButton}
            type="button"
            className="btn btn--outline btn--small"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button type="button" className="dialog__danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
function PageHead({ trackId, onClear }) {
  return (
    <header className="page-head">
      <div>
        <h1 className="page-title">
          My Skills
          <span className="scribble scribble--title" aria-hidden="true" />
        </h1>
        <p className="page-sub">Your identified skills across categories.</p>
      </div>
      {trackId && (
        <div className="page-head__actions">
          <TargetChip trackId={trackId} />
          {onClear && (
            <button type="button" className="btn-clear" onClick={onClear}>
              Clear Results
            </button>
          )}
        </div>
      )}
    </header>
  );
}

function Warnings({ items }) {
  if (!items.length) return null;
  return (
    <div className="warn-list">
      {items.map((warning) => (
        <div
          key={warning.code}
          className={`note-box${warning.level === "warning" ? " is-warning" : ""}`}
          role="status"
        >
          {warning.message}
        </div>
      ))}
    </div>
  );
}

export default function Skills() {
  const navigate = useNavigate();
  const { user, careerGoal, cv, githubUrl, update } = useApp();
  const assessed = Boolean(cv || githubUrl); // CV and GitHub are optional
  const trackId = normalizeTrackId(careerGoal);
  const [active, setActive] = useState("all");
  const [confirmClear, setConfirmClear] = useState(false);

  // The source shown to the student is what he actually provided.
  const mode =
    cv && githubUrl ? "cv_and_github" : cv ? "cv_only" : "github_only";

  const clearMessage =
    cv && githubUrl
      ? "This will remove your saved CV and GitHub analysis. You will need to upload your CV and connect your GitHub account again. This cannot be undone."
      : cv
        ? "This will remove your saved CV analysis. You will need to upload your CV again. This cannot be undone."
        : "This will remove your saved GitHub analysis. You will need to connect your GitHub account again. This cannot be undone.";

  // Only the sources the student really provided are shown as evidence.
  const provided = [cv ? "cv" : null, githubUrl ? "github" : null].filter(
    Boolean,
  );

  // No CV/GitHub means "not assessed", never "zero skills".
  const { profile, loading, error, retry } = useSkillProfile(trackId, assessed);

  const skills = useMemo(() => {
    if (!profile) return [];
    return [...profile.skills].sort(
      (a, b) =>
        (LEVEL_RANK[b.level] || 0) - (LEVEL_RANK[a.level] || 0) ||
        b.confidence - a.confidence,
    );
  }, [profile]);

  const categories = useMemo(() => {
    const counts = {};
    skills.forEach((s) => {
      counts[s.category] = (counts[s.category] || 0) + 1;
    });
    return Object.entries(counts);
  }, [skills]);

  const stats = useMemo(() => {
    const total = skills.length;
    const avg = total
      ? Math.round(
          (skills.reduce((sum, s) => sum + s.confidence, 0) / total) * 100,
        )
      : 0;
    return {
      total,
      advanced: skills.filter((s) => s.level === "advanced").length,
      intermediate: skills.filter((s) => s.level === "intermediate").length,
      beginner: skills.filter((s) => s.level === "beginner").length,
      verified: skills.filter((s) => s.source === "cv_and_github").length,
      avg,
    };
  }, [skills]);

  // Clear Results asks first, then removes the saved analysis data and goes
  // back to Career Goal (Upload CV) to start again.
  const handleClear = () => {
    update({ careerGoal: null, cv: null, githubUrl: "" });
    navigate("/career-goal");
  };

  const visible =
    active === "all" ? skills : skills.filter((s) => s.category === active);

  /* ---------- Empty / loading / error states ---------- */

  if (!assessed || !trackId) {
    // Contract warning NO_CV_OR_GITHUB (info) plus our own explanation.
    const warnings = assessed ? [] : buildWarnings({ provided: false });
    return (
      <div className="page page--wide">
        <PageHead trackId={trackId} />
        <div className="skills-stack">
          <Card title="No skills to show yet" rings={5}>
            <p className="muted">
              {assessed
                ? "Choose your target career to see your skills preview."
                : "Not having a CV or GitHub link does not mean you have no skills. Add either one whenever you are ready and we will find your skills."}
            </p>
            <button
              type="button"
              className="btn btn--primary btn--small"
              style={{ marginTop: 18 }}
              onClick={() => navigate("/career-goal")}
            >
              Go to Career Goal
            </button>
          </Card>
          <Warnings items={warnings} />
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page page--wide">
        <PageHead trackId={trackId} />
        <div className="skills-stack">
          <Card title="Loading your skills" rings={4}>
            <p className="muted" role="status">
              Loading your skills...
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="page page--wide">
        <PageHead trackId={trackId} />
        <div className="skills-stack">
          <Card title="Could not load your skills" rings={4}>
            <p className="muted" role="alert">
              {error}
            </p>
            <button
              type="button"
              className="btn btn--primary btn--small"
              style={{ marginTop: 18 }}
              onClick={retry}
            >
              Try again
            </button>
          </Card>
        </div>
      </div>
    );
  }

  /* ---------- Skill profile ---------- */

  const warnings = buildWarnings({ provided: true, backend: profile.warnings });

  return (
    <div className="page page--wide">
      <PageHead trackId={trackId} onClear={() => setConfirmClear(true)} />

      <div className="skills-stack">
        <Card title="Profile overview" rings={4}>
          <dl className="profile-info">
            <div>
              <dt>Name</dt>
              <dd>{user?.name}</dd>
            </div>
            <div>
              <dt>Assessed from</dt>
              <dd>{MODE_LABELS[mode]}</dd>
            </div>
            <div>
              <dt>Skills found</dt>
              <dd>{stats.total}</dd>
            </div>
          </dl>
        </Card>

        <Warnings items={warnings} />

        <div className="stat-grid">
          <div className="stat">
            <small>Total Skills</small>
            <strong>{stats.total}</strong>
          </div>
          <div className="stat">
            <small>Advanced</small>
            <strong>{stats.advanced}</strong>
          </div>
          <div className="stat">
            <small>Intermediate</small>
            <strong>{stats.intermediate}</strong>
          </div>
          <div className="stat">
            <small>Beginner</small>
            <strong>{stats.beginner}</strong>
          </div>
          <div className="stat">
            <small>Verified by CV + GitHub</small>
            <strong>{stats.verified}</strong>
          </div>
          <div className="stat stat--main">
            <small>Avg Confidence</small>
            <strong>{stats.avg}%</strong>
          </div>
        </div>

        <div className="filters" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`filter${active === "all" ? " is-active" : ""}`}
            onClick={() => setActive("all")}
            aria-pressed={active === "all"}
          >
            All <span>{skills.length}</span>
          </button>
          {categories.map(([category, count]) => (
            <button
              key={category}
              type="button"
              className={`filter${active === category ? " is-active" : ""}`}
              onClick={() => setActive(category)}
              aria-pressed={active === category}
            >
              {CATEGORY_LABELS[category] ?? category} <span>{count}</span>
            </button>
          ))}
        </div>

        <div className="skill-grid">
          {visible.map((skill) => (
            <SkillBox
              key={skill.skill_id ?? skill.name}
              skill={skill}
              provided={provided}
            />
          ))}
        </div>

        <aside className="note-box">
          How to read this
          <p>
            Confidence shows how strong the evidence is. Skills found in both
            your CV and GitHub are verified and carry the most weight. A skill
            counts as yours when its confidence is 60% or more. These skills are
            preview data until the analysis service is connected.
          </p>
        </aside>
      </div>

      {confirmClear && (
        <ConfirmDialog
          title="Clear your results?"
          message={clearMessage}
          confirmLabel="clear results"
          onConfirm={handleClear}
          onCancel={() => setConfirmClear(false)}
        />
      )}
    </div>
  );
}
