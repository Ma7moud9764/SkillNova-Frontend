import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Badge from "../components/Badge";
import Card from "../components/Card";
import TargetChip from "../components/TargetChip";
import { useApp } from "../context/AppContext";
import { useGaps } from "../hooks/useGaps";
import { buildWarnings } from "../config/errors";
import { normalizeTrackId, trackName } from "../config/tracks";
import {
  GAP_STATUS_LABELS,
  PRIORITY_LABELS,
  tierToPriority,
} from "../config/skills";
import "../styles/skills.css";
import "../styles/skillGaps.css";

const PRIORITIES = ["high", "important", "low"];

function PageHead({ targetId, viewedName }) {
  return (
    <header className="page-head">
      <div>
        <h1 className="page-title">
          Skill Gaps
          <span className="scribble scribble--title" aria-hidden="true" />
        </h1>
        <p className="page-sub">
          {viewedName
            ? `Skills you still need for ${viewedName}, most important first.`
            : "Skills you still need for your career, most important first."}
        </p>
      </div>
      {targetId && (
        <div className="page-head__actions">
          <TargetChip trackId={targetId} />
        </div>
      )}
    </header>
  );
}

function GapRow({ gap }) {
  const priority = tierToPriority(gap.tier);
  const demand = gap.market_demand_pct;
  const hasDemand = typeof demand === "number";
  const confidence =
    typeof gap.student_confidence === "number"
      ? Math.round(gap.student_confidence * 100)
      : null;

  return (
    <li className="gap-row">
      <span
        className="gap-row__rank"
        aria-label={`Priority number ${gap.priority}`}
      >
        {gap.priority}
      </span>

      <div className="gap-row__main">
        <div className="gap-row__title">
          <h3>{gap.name}</h3>
          <span className={`prio prio--${priority}`}>
            {PRIORITY_LABELS[priority]}
          </span>
          <Badge tone={gap.status === "weak" ? "progress" : "muted"}>
            {GAP_STATUS_LABELS[gap.status] ?? gap.status}
            {gap.status === "weak" &&
              confidence !== null &&
              ` (${confidence}%)`}
          </Badge>
        </div>

        <div
          className="demand"
          title="Share of this career's job postings that ask for the skill"
        >
          <span className="demand__label">Market demand</span>
          <span className="demand__bar" aria-hidden="true">
            <i style={{ width: `${hasDemand ? Math.min(demand, 100) : 0}%` }} />
          </span>
          <strong>{hasDemand ? `${demand}%` : "Not available"}</strong>
        </div>
      </div>
    </li>
  );
}

export default function SkillGaps() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { careerGoal, cv, githubUrl } = useApp();
  const assessed = Boolean(cv || githubUrl); // CV and GitHub are optional
  const targetId = normalizeTrackId(careerGoal);
  // A career picked on Career Matches comes in the link; otherwise the target.
  const trackId = normalizeTrackId(params.get("track")) ?? targetId;
  const viewedName = trackName(trackId);
  const { data, loading, error, retry } = useGaps(trackId, assessed);
  const [active, setActive] = useState("all");

  const gaps = useMemo(() => data?.gaps ?? [], [data]);
  const counts = useMemo(() => {
    const result = { high: 0, important: 0, low: 0 };
    gaps.forEach((gap) => {
      result[tierToPriority(gap.tier)] += 1;
    });
    return result;
  }, [gaps]);

  const visible =
    active === "all"
      ? gaps
      : gaps.filter((gap) => tierToPriority(gap.tier) === active);

  /* ---------- Empty / loading / error states ---------- */

  if (!assessed || !trackId) {
    const warnings = assessed ? [] : buildWarnings({ provided: false });
    return (
      <div className="page page--wide">
        <PageHead targetId={targetId} viewedName={viewedName} />
        <div className="gaps-stack">
          <Card title="No gaps to show yet" rings={5}>
            <p className="muted">
              {assessed
                ? "Choose your target career to see your skill gaps."
                : "Without a CV or GitHub link we cannot judge your skills, so nothing is marked as missing. Add either one whenever you are ready and we will find your gaps."}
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
          {warnings.map((warning) => (
            <div key={warning.code} className="note-box" role="status">
              {warning.message}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page page--wide">
        <PageHead targetId={targetId} viewedName={viewedName} />
        <div className="gaps-stack">
          <Card title="Loading your gaps" rings={4}>
            <p className="muted" role="status">
              Loading your skill gaps...
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page page--wide">
        <PageHead targetId={targetId} viewedName={viewedName} />
        <div className="gaps-stack">
          <Card title="Could not load your gaps" rings={4}>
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

  if (!data) {
    // This career has no gap data yet. Nothing is invented.
    return (
      <div className="page page--wide">
        <PageHead targetId={targetId} viewedName={viewedName} />
        <div className="gaps-stack">
          <Card title="Gap details are not available yet" rings={4}>
            <p className="muted">
              Detailed skill gaps with market demand are not available for{" "}
              {viewedName} yet. You can still see its matched skills and gaps on
              Career Matches.
            </p>
            <button
              type="button"
              className="btn btn--primary btn--small"
              style={{ marginTop: 18 }}
              onClick={() => navigate("/career-matches")}
            >
              Go to Career Matches
            </button>
          </Card>
        </div>
      </div>
    );
  }

  /* ---------- Skill gaps ---------- */

  return (
    <div className="page page--wide">
      <PageHead targetId={targetId} viewedName={viewedName} />

      <div className="gaps-stack">
        <div className="gap-stats">
          <div className="stat">
            <small>Total gaps</small>
            <strong>{data.total_gaps}</strong>
          </div>
          <div className="stat">
            <small>High</small>
            <strong>{counts.high}</strong>
          </div>
          <div className="stat">
            <small>Important</small>
            <strong>{counts.important}</strong>
          </div>
          <div className="stat">
            <small>Low</small>
            <strong>{counts.low}</strong>
          </div>
          <div className="stat stat--main">
            <small>Matching Score</small>
            <strong>
              {typeof data.matching_score === "number"
                ? `${data.matching_score}%`
                : "Not assessed"}
            </strong>
          </div>
        </div>

        <div className="filters" role="group" aria-label="Filter by priority">
          <button
            type="button"
            className={`filter${active === "all" ? " is-active" : ""}`}
            onClick={() => setActive("all")}
            aria-pressed={active === "all"}
          >
            All <span>{gaps.length}</span>
          </button>
          {PRIORITIES.map((priority) => (
            <button
              key={priority}
              type="button"
              className={`filter${active === priority ? " is-active" : ""}`}
              onClick={() => setActive(priority)}
              aria-pressed={active === priority}
            >
              {PRIORITY_LABELS[priority]} <span>{counts[priority]}</span>
            </button>
          ))}
        </div>

        {visible.length ? (
          <ol className="gap-list-page">
            {visible.map((gap) => (
              <GapRow key={gap.skill_id} gap={gap} />
            ))}
          </ol>
        ) : (
          <p className="muted">No gaps with this priority.</p>
        )}

        <aside className="note-box">
          How to read this
          <p>
            Skills are ordered by how often employers ask for them. High
            priority skills are core for this career, Important skills come
            next, and Low priority skills are nice to have. Market demand is the
            share of this career's job postings that ask for the skill.
            {gaps.length < data.total_gaps &&
              ` Showing the top ${gaps.length} of ${data.total_gaps} gaps.`}{" "}
            These gaps are preview data until the analysis service is connected.
          </p>
        </aside>
      </div>
    </div>
  );
}
