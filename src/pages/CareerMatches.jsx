import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "../components/Badge";
import Card from "../components/Card";
import MatchRing from "../components/MatchRing";
import NotebookCard from "../components/NotebookCard";
import TargetChip from "../components/TargetChip";
import { IconCheck } from "../components/Icons";
import { useApp } from "../context/AppContext";
import { useMatches } from "../hooks/useMatches";
import { buildWarnings } from "../config/errors";
import { normalizeTrackId, trackName } from "../config/tracks";
import { skillLabel } from "../config/skills";
import "../styles/careerMatches.css";

// How many gaps are visible before "Show all".
const GAPS_PREVIEW = 12;

const percent = (value) =>
  typeof value === "number" ? `${Math.round(value * 100)}%` : "Not assessed";

const oneDecimal = (value) =>
  typeof value === "number" ? `${value.toFixed(1)}%` : "Not assessed";

// Gaps = missing core skills first, then weak skills, then the other
// missing skills. Plain list of ids, with no labels.
function buildGaps(match) {
  return [
    ...new Set([
      ...match.missing_core_skills,
      ...match.weak_skills,
      ...match.missing_skills,
    ]),
  ];
}

function PageHead({ trackId }) {
  return (
    <header className="page-head">
      <div>
        <h1 className="page-title">
          Career Matches
          <span className="scribble scribble--title" aria-hidden="true" />
        </h1>
        <p className="page-sub">
          Careers that fit your skills, from the best match down.
        </p>
      </div>
      {trackId && (
        <div className="page-head__actions">
          <TargetChip trackId={trackId} />
        </div>
      )}
    </header>
  );
}

// Small selectable card: one per career.
function TrackTile({ match, selected, isTarget, isTop, onSelect }) {
  const name = trackName(match.track_id) ?? match.track;
  const score = match.assessed ? match.matching_score : null;
  const width =
    typeof score === "number" ? Math.min(100, Math.max(0, score)) : 0;

  return (
    <button
      type="button"
      className={`track-tile${selected ? " is-selected" : ""}${isTop ? " is-top" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className="track-tile__top">
        <span className="track-tile__rank">#{match.rank}</span>
        {isTop && <span className="track-tile__flag">Best match</span>}
        {isTarget && !isTop && (
          <span className="track-tile__flag is-target">Your target</span>
        )}
      </span>
      <strong className="track-tile__name">{name}</strong>
      <span className="track-tile__score">
        {typeof score === "number" ? `${score.toFixed(1)}%` : "Not assessed"}
      </span>
      <span className="track-tile__bar" aria-hidden="true">
        <span style={{ width: `${width}%` }} />
      </span>
      <span className="track-tile__counts">
        <span>{match.matched_skills.length} matched</span>
        <span>{buildGaps(match).length} gaps</span>
      </span>
    </button>
  );
}

// Full details of the selected career.
function MatchDetail({ match, isTarget, isTop, rules, onViewGaps }) {
  // NEW: onViewGaps
  const [showAll, setShowAll] = useState(false);
  const gaps = buildGaps(match);
  const visibleGaps = showAll ? gaps : gaps.slice(0, GAPS_PREVIEW);
  const hidden = gaps.length - visibleGaps.length;
  const name = trackName(match.track_id) ?? match.track;
  const breakdown = match.evidence_breakdown;

  return (
    <NotebookCard rings={3} className="match-detail">
      <header className="match-detail__head">
        <div className="match-detail__title">
          <h2>{name}</h2>
          <div className="match-detail__badges">
            {isTop && <Badge tone="done">Suggested main career</Badge>}
            {isTarget && <Badge tone="info">Your target career</Badge>}
          </div>
        </div>
        <div className="match-detail__score">
          <MatchRing score={match.assessed ? match.matching_score : null} />
          <span>Matching Score</span>
        </div>
      </header>

      <dl className="match-detail__stats">
        <div title={rules?.coverage_score}>
          <dt>Coverage</dt>
          <dd>{oneDecimal(match.coverage_score)}</dd>
        </div>
        <div title={rules?.evidence_strength}>
          <dt>Evidence strength</dt>
          <dd>{percent(match.evidence_strength)}</dd>
        </div>
        <div>
          <dt>CV + GitHub</dt>
          <dd>{breakdown.cv_and_github}</dd>
        </div>
        <div>
          <dt>GitHub only</dt>
          <dd>{breakdown.github_only}</dd>
        </div>
        <div>
          <dt>CV only</dt>
          <dd>{breakdown.cv_only}</dd>
        </div>
      </dl>

      <div className="match-detail__skills">
        <section className="skills-panel skills-panel--matched">
          <h3>
            Matched <span>{match.matched_skills.length}</span>
          </h3>
          {match.matched_skills.length ? (
            <ul className="skill-chips">
              {match.matched_skills.map((id) => (
                <li key={id} className="skill-chip skill-chip--matched">
                  <IconCheck width={14} height={14} />
                  {skillLabel(id)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No matched skills yet for this career.</p>
          )}
        </section>

        <section className="skills-panel skills-panel--gaps">
          <h3>
            Gaps <span>{gaps.length}</span>
          </h3>
          {gaps.length ? (
            <>
              <ul className="skill-chips">
                {visibleGaps.map((id) => (
                  <li key={id} className="skill-chip">
                    {skillLabel(id)}
                  </li>
                ))}
              </ul>
              {gaps.length > GAPS_PREVIEW && (
                <button
                  type="button"
                  className="match-detail__toggle"
                  onClick={() => setShowAll((value) => !value)}
                  aria-expanded={showAll}
                >
                  {showAll ? "Show fewer" : `Show ${hidden} more`}
                </button>
              )}
              {/* NEW: opens Skill Gaps for the selected career */}
              <button
                type="button"
                className="btn btn--primary btn--small"
                style={{ marginTop: 20 }}
                onClick={onViewGaps}
              >
                View gaps by priority
              </button>
            </>
          ) : (
            <p className="muted">No gaps. You cover every required skill.</p>
          )}
        </section>
      </div>
    </NotebookCard>
  );
}

export default function CareerMatches() {
  const navigate = useNavigate();
  const { careerGoal, cv, githubUrl } = useApp();
  const assessed = Boolean(cv || githubUrl); // CV and GitHub are optional
  const trackId = normalizeTrackId(careerGoal);
  const { data, loading, error, retry } = useMatches(assessed);
  const [selectedId, setSelectedId] = useState(null);

  /* ---------- Empty / loading / error states ---------- */

  if (!assessed) {
    // No CV/GitHub means "not assessed": nothing is invented, no zero score.
    const warnings = buildWarnings({ provided: false });
    return (
      <div className="page page--wide">
        <PageHead trackId={trackId} />
        <div className="matches-stack">
          <Card title="No matches to show yet" rings={5}>
            <p className="muted">
              Not having a CV or GitHub link does not mean you do not fit a
              career. Add either one whenever you are ready and we will match
              your skills with careers.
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
        <PageHead trackId={trackId} />
        <div className="matches-stack">
          <Card title="Loading your matches" rings={4}>
            <p className="muted" role="status">
              Loading your matches...
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page page--wide">
        <PageHead trackId={trackId} />
        <div className="matches-stack">
          <Card title="Could not load your matches" rings={4}>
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

  /* ---------- Matches ---------- */

  // Best match is open by default; the student can pick another career.
  const selected =
    data.matches.find((m) => m.track_id === selectedId) ?? data.matches[0];

  return (
    <div className="page page--wide">
      <PageHead trackId={trackId} />

      <div className="matches-stack">
        <div className="track-grid" role="group" aria-label="Choose a career">
          {data.matches.map((match) => (
            <TrackTile
              key={match.track_id}
              match={match}
              selected={match.track_id === selected.track_id}
              isTop={match.rank === 1}
              isTarget={match.track_id === trackId}
              onSelect={() => setSelectedId(match.track_id)}
            />
          ))}
        </div>

        <MatchDetail
          key={selected.track_id}
          match={selected}
          isTop={selected.rank === 1}
          isTarget={selected.track_id === trackId}
          rules={data.scoring_rules}
          onViewGaps={() => navigate(`/skill-gaps?track=${selected.track_id}`)} // NEW
        />

        <aside className="note-box">
          How to read this
          <p>
            The ring shows your Matching Score for each career. The career with
            the highest score is suggested as your main career. Coverage is how
            many of the required skills you already have, and evidence strength
            is how well your CV and GitHub back them up. Gaps are the skills
            still missing for the career. These matches are preview data until
            the analysis service is connected.
          </p>
        </aside>
      </div>
    </div>
  );
}
