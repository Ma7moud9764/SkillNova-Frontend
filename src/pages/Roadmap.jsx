import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Badge from "../components/Badge";
import Card from "../components/Card";
import TargetChip from "../components/TargetChip";
import { IconCheck, IconClose } from "../components/Icons";
import platformsData from "../mocks/platforms.json";
import { useApp } from "../context/AppContext";
import { useRoadmap } from "../hooks/useRoadmap";
import { useRoadmapProgress } from "../hooks/useRoadmapProgress";
import { buildWarnings } from "../config/errors";
import { normalizeTrackId, trackName } from "../config/tracks";
import {
  PROVIDER_NAMES,
  RESOURCE_TYPE_LABELS,
  freeResourcesFor,
} from "../config/roadmap";
import {
  GAP_STATUS_LABELS,
  PRIORITY_LABELS,
  tierToPriority,
} from "../config/skills";
import "../styles/skills.css";
import "../styles/skillGaps.css";
import "../styles/roadmap.css";

const STATUS_TEXT = {
  completed: "Completed",
  current: "Current",
  pending: "Pending",
};

const cap = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

function PageHead({ targetId, viewedName, right }) {
  return (
    <header className="page-head">
      <div>
        <h1 className="page-title">
          Roadmap
          <span className="scribble scribble--title" aria-hidden="true" />
        </h1>
        <p className="page-sub">
          {viewedName
            ? `Your learning path for ${viewedName}, one skill at a time.`
            : "Your learning path, one skill at a time."}
        </p>
      </div>
      <div className="page-head__actions">
        {targetId && <TargetChip trackId={targetId} />}
        {right}
      </div>
    </header>
  );
}

function MessageCard({ title, rings = 4, children, action }) {
  return (
    <div className="roadmap-stack">
      <Card title={title} rings={rings}>
        {children}
        {action}
      </Card>
    </div>
  );
}

function PriorityTag({ tier }) {
  if (!tier) return null;
  const priority = tierToPriority(tier);
  return (
    <span className={`prio prio--${priority}`}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

function SkillCheckbox({ checked, onChange, name }) {
  return (
    <label className="rm-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={`Mark ${name} as completed`}
      />
      <span className="rm-check__box" aria-hidden="true">
        {checked && <IconCheck width={13} height={13} />}
      </span>
      <span>Mark as Completed</span>
    </label>
  );
}

function SkillNode({ step, tier, status, selected, onOpen, onToggle }) {
  return (
    <li className="rm-item">
      <div
        className={`rm-node is-${status}${step.optional ? " is-optional" : ""}${selected ? " is-selected" : ""}`}
      >
        <button
          type="button"
          className="rm-node__main"
          onClick={onOpen}
          aria-pressed={selected}
        >
          <span className="rm-node__num" aria-hidden="true">
            {status === "completed" ? (
              <IconCheck width={14} height={14} />
            ) : (
              step.order
            )}
          </span>
          <span className="rm-node__text">
            <strong>{step.name}</strong>
            <span className="rm-node__meta">
              <PriorityTag tier={tier} />
              <span className="rm-node__status">{STATUS_TEXT[status]}</span>
            </span>
          </span>
        </button>
        <SkillCheckbox
          checked={status === "completed"}
          onChange={onToggle}
          name={step.name}
        />
      </div>
    </li>
  );
}

function PanelSection({ title, children }) {
  return (
    <section className="rm-panel__section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function Resources({ resources, platformNames }) {
  if (!resources.length) {
    return (
      <p className="muted">No free resources are listed for this skill yet.</p>
    );
  }
  return (
    <ul className="rm-resources">
      {resources.map((resource) => (
        <li key={resource.resource_id} className="rm-resource">
          <div className="rm-resource__top">
            <strong>{resource.title}</strong>
            <Badge tone="info">
              {RESOURCE_TYPE_LABELS[resource.type] ?? cap(resource.type)}
            </Badge>
          </div>
          <p className="rm-resource__meta">
            <span>
              {platformNames[resource.provider] ??
                PROVIDER_NAMES[resource.provider] ??
                resource.provider}
            </span>
            <span>Duration not provided</span>
          </p>
          <a
            className="rm-resource__link"
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open resource
          </a>
        </li>
      ))}
    </ul>
  );
}

function SkillDetailsPanel({
  step,
  gap,
  status,
  resources,
  platformNames,
  onClose,
  onToggle,
}) {
  const demand = gap?.market_demand_pct;
  const hasDemand = typeof demand === "number";

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside className="rm-panel" aria-label={`${step.name} details`}>
      <div className="rm-panel__head">
        <h2>{step.name}</h2>
        <button
          type="button"
          className="rm-panel__close"
          onClick={onClose}
          aria-label="Close details"
        >
          <IconClose width={18} height={18} />
        </button>
      </div>

      <div className="rm-panel__badges">
        <PriorityTag tier={gap?.tier} />
        <Badge
          tone={
            status === "completed"
              ? "done"
              : status === "current"
                ? "progress"
                : "muted"
          }
        >
          {STATUS_TEXT[status]}
        </Badge>
        <Badge tone="muted">
          {GAP_STATUS_LABELS[step.status] ?? step.status}
        </Badge>
        {step.level && <Badge tone="info">{cap(step.level)}</Badge>}
      </div>

      <PanelSection title="Why this skill">
        <p className="rm-panel__text">
          {step.reason ||
            "A short description is not available for this skill."}
        </p>
        <p className="rm-panel__phase">
          Phase {step.phase}: {step.phase_name}
        </p>
      </PanelSection>

      <PanelSection title="Market demand">
        <div className="demand">
          <span className="demand__bar" aria-hidden="true">
            <i style={{ width: `${hasDemand ? Math.min(demand, 100) : 0}%` }} />
          </span>
          <strong>{hasDemand ? `${demand}%` : "Not available"}</strong>
        </div>
      </PanelSection>

      <PanelSection title="Prerequisites">
        <p className="muted">
          Prerequisites are not provided in the roadmap data yet. Skills in
          earlier phases come first.
        </p>
      </PanelSection>

      <PanelSection title="Free learning resources">
        <Resources resources={resources} platformNames={platformNames} />
      </PanelSection>

      <div className="rm-panel__foot">
        <SkillCheckbox
          checked={status === "completed"}
          onChange={onToggle}
          name={step.name}
        />
      </div>
    </aside>
  );
}

const NO_STEPS = [];
const PLATFORMS = platformsData.platforms;

export default function Roadmap() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, careerGoal, cv, githubUrl } = useApp();
  const assessed = Boolean(cv || githubUrl);
  const targetId = normalizeTrackId(careerGoal);
  const trackId = normalizeTrackId(params.get("track")) ?? targetId;
  const viewedName = trackName(trackId);
  const { data, loading, error, retry } = useRoadmap(trackId, assessed);

  const steps = data?.steps ?? NO_STEPS;
  const initial = useMemo(
    () => steps.filter((s) => s.completed).map((s) => s.skill_id),
    [steps],
  );
  const { completed, hasSaved, toggle, clear } = useRoadmapProgress(
    user?.email,
    trackId,
    initial,
  );
  const [openId, setOpenId] = useState(null);

  const doneSet = useMemo(() => new Set(completed), [completed]);
  const currentId =
    steps.find((s) => !doneSet.has(s.skill_id))?.skill_id ?? null;
  const statusOf = (step) =>
    doneSet.has(step.skill_id)
      ? "completed"
      : step.skill_id === currentId
        ? "current"
        : "pending";
  const doneCount = steps.filter((s) => doneSet.has(s.skill_id)).length;
  const percent = steps.length
    ? Math.round((doneCount / steps.length) * 100)
    : 0;
  const opened = steps.find((s) => s.skill_id === openId) ?? null;

  const phases = useMemo(() => {
    const list = [];
    steps.forEach((step) => {
      const last = list[list.length - 1];
      if (last && last.phase === step.phase) last.steps.push(step);
      else
        list.push({ phase: step.phase, name: step.phase_name, steps: [step] });
    });
    return list;
  }, [steps]);

  const platformNames = useMemo(
    () => Object.fromEntries(PLATFORMS.map((p) => [p.platform_id, p.name])),
    [],
  );

  if (!trackId) {
    return (
      <div className="page page--wide">
        <PageHead targetId={targetId} viewedName={viewedName} />
        <MessageCard
          title="No roadmap to show yet"
          rings={5}
          action={
            <button
              type="button"
              className="btn btn--primary btn--small"
              style={{ marginTop: 18 }}
              onClick={() => navigate("/career-goal")}
            >
              Go to Career Goal
            </button>
          }
        >
          <p className="muted">
            Choose your target career to see your roadmap.
          </p>
        </MessageCard>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page page--wide">
        <PageHead targetId={targetId} viewedName={viewedName} />
        <MessageCard title="Loading your roadmap" rings={4}>
          <p className="muted" role="status">
            Loading your roadmap...
          </p>
        </MessageCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page page--wide">
        <PageHead targetId={targetId} viewedName={viewedName} />
        <MessageCard
          title="Could not load your roadmap"
          rings={4}
          action={
            <button
              type="button"
              className="btn btn--primary btn--small"
              style={{ marginTop: 18 }}
              onClick={retry}
            >
              Try again
            </button>
          }
        >
          <p className="muted" role="alert">
            {error}
          </p>
        </MessageCard>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page page--wide">
        <PageHead targetId={targetId} viewedName={viewedName} />
        <MessageCard
          title="Roadmap details are not available yet"
          rings={4}
          action={
            <button
              type="button"
              className="btn btn--primary btn--small"
              style={{ marginTop: 18 }}
              onClick={() => navigate("/career-matches")}
            >
              Go to Career Matches
            </button>
          }
        >
          <p className="muted">
            The roadmap for {viewedName} is not available yet
            {assessed ? "" : " without a CV or GitHub link"}. You can still see
            its matched skills and gaps on Career Matches.
          </p>
        </MessageCard>
      </div>
    );
  }

  const warnings = assessed
    ? buildWarnings({ provided: true, backend: data.warnings })
    : buildWarnings({ provided: false });

  return (
    <div className={`page page--wide${opened ? " has-panel" : ""}`}>
      <PageHead
        targetId={targetId}
        viewedName={viewedName}
        right={
          <button
            type="button"
            className="btn btn--outline rm-clear"
            onClick={clear}
            disabled={!hasSaved}
          >
            Clear Progress
          </button>
        }
      />

      <div className="roadmap-stack">
        {warnings.map((warning) => (
          <div key={warning.code} className="note-box" role="status">
            {warning.message}
          </div>
        ))}

        {steps.length ? (
          <>
            <div className="rm-progress">
              <div className="rm-progress__text">
                <strong>
                  {doneCount} of {steps.length} skills completed
                </strong>
                <span>
                  Progress is for your own tracking and does not change your
                  scores.
                </span>
              </div>
              <div
                className="rm-progress__bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-label="Roadmap progress"
              >
                <span style={{ width: `${percent}%` }} />
              </div>
              <strong>{percent}%</strong>
            </div>

            <ul className="rm-legend" aria-label="Status colors">
              <li>
                <i className="rm-swatch is-completed" /> Completed
              </li>
              <li>
                <i className="rm-swatch is-current" /> Current
              </li>
              <li>
                <i className="rm-swatch is-pending" /> Pending
              </li>
              <li>
                <i className="rm-swatch is-optional" /> Optional
              </li>
            </ul>

            {phases.map((phase) => (
              <section key={phase.phase} className="rm-phase">
                <h2 className="rm-phase__title">
                  <span>Phase {phase.phase}</span>
                  {phase.name}
                </h2>
                <ol className="rm-list">
                  {phase.steps.map((step) => (
                    <SkillNode
                      key={step.skill_id}
                      step={step}
                      tier={data.gapById[step.skill_id]?.tier}
                      status={statusOf(step)}
                      selected={step.skill_id === openId}
                      onOpen={() => setOpenId(step.skill_id)}
                      onToggle={() => toggle(step.skill_id)}
                    />
                  ))}
                </ol>
              </section>
            ))}
          </>
        ) : (
          <Card title="Nothing left to learn right now" rings={4}>
            <p className="muted">
              No skills are missing for {viewedName}, so there are no steps in
              your roadmap.
            </p>
          </Card>
        )}

        <aside className="note-box">
          How to read this
          <p>
            Skills follow the phases of your roadmap. The yellow skill is the
            one to work on now; when you complete it, the next skill becomes
            current. Select any skill to see its details and free resources.
            These skills come from sample data until the analysis service is
            connected.
          </p>
        </aside>
      </div>

      {opened && (
        <SkillDetailsPanel
          step={opened}
          gap={data.gapById[opened.skill_id]}
          status={statusOf(opened)}
          resources={freeResourcesFor(opened, data.resourceById)}
          platformNames={platformNames}
          onClose={() => setOpenId(null)}
          onToggle={() => toggle(opened.skill_id)}
        />
      )}
    </div>
  );
}
