import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import NotebookCard from "../components/NotebookCard";
import TargetChip from "../components/TargetChip";
import { trackName, normalizeTrackId } from "../config/tracks";
import {
  IconBook,
  IconGaps,
  IconMatches,
  IconRoadmap,
} from "../components/Icons";
import { useApp } from "../context/AppContext";
import { useSkillProfile } from "../hooks/useSkillProfile";
import { useMatches } from "../hooks/useMatches";
import { useGaps } from "../hooks/useGaps";
import { useRoadmap } from "../hooks/useRoadmap";
import { useRoadmapProgress } from "../hooks/useRoadmapProgress";
import {
  OWNED_CONFIDENCE,
  PRIORITY_LABELS,
  tierToPriority,
} from "../config/skills";
import "../styles/skillGaps.css";
import "../styles/dashboard.css";

/* ---------- Student without a career goal (matches the Figma design) ---------- */

function Pin({ x, y, color }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 0c-7-9-11-13-11-20a11 11 0 1122 0c0 7-4 11-11 20z"
        fill={color}
      />
      <circle cx="0" cy="-20" r="4.2" fill="#fff" />
    </g>
  );
}

function JourneyNotebook() {
  return (
    <NotebookCard
      className="journey"
      rings={9}
      aria-label="Your journey: Discover, Learn, Grow"
    >
      <p className="journey__title">Your journey</p>
      <svg className="journey__art" viewBox="0 0 380 330" role="presentation">
        <g
          fontFamily="Caveat, cursive"
          fontSize="30"
          fontStyle="italic"
          fill="var(--navy)"
        >
          <text x="8" y="96">
            Discover
          </text>
          <text x="8" y="196">
            Learn
          </text>
          <text x="8" y="296">
            Grow
          </text>
        </g>
        <g
          fill="none"
          stroke="var(--navy)"
          strokeWidth="2"
          strokeDasharray="7 7"
          strokeLinecap="round"
        >
          <path d="M120 92 C 180 98, 250 90, 318 68" />
          <path d="M326 70 C 345 130, 305 180, 250 198" />
          <path d="M82 192 C 130 182, 180 205, 228 200" />
          <path d="M252 206 C 320 220, 285 262, 318 296" />
          <path d="M70 292 C 150 280, 230 310, 300 296" />
        </g>
        <Pin x={326} y={60} color="#F5B82E" />
        <Pin x={236} y={200} color="var(--teal)" />
        <Pin x={324} y={308} color="#F5B82E" />
      </svg>
    </NotebookCard>
  );
}

function NewStudentDashboard() {
  const navigate = useNavigate();

  return (
    <div className="welcome">
      <div className="welcome__text">
        <h2 className="display">
          Welcome to
          <br />
          SkillNova
        </h2>
        <span className="scribble" aria-hidden="true" />
        <p className="welcome__lead">Your career journey starts here.</p>
        <p className="welcome__body">
          Set your target career to get a personalized roadmap, skill
          recommendations, and resources tailored to your goals.
        </p>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => navigate("/career-goal")}
        >
          Set Your Career Goal
        </button>
        <div className="note-box">
          Insights and recommendations will appear as we learn more about you.
        </div>
      </div>
      <JourneyNotebook />
    </div>
  );
}

/* ---------- Student who already chose a career goal ----------
   Everything here comes from the same hooks the other pages use, so a
   number on the Dashboard always matches the page it links to. */

const TIER_RANK = { core: 0, important: 1 };
const tierRank = (tier) => TIER_RANK[tier] ?? 2;
const firstName = (name = "") => name.trim().split(/\s+/)[0] || "there";

function ScoreRing({ score, emptyLabel }) {
  const size = 176;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const assessed = typeof score === "number";
  const offset = assessed ? circumference * (1 - score / 100) : circumference;

  return (
    <div
      className="dx-ring"
      role="img"
      aria-label={assessed ? `Matching Score ${score} percent` : emptyLabel}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={stroke}
        />
        {assessed && (
          <circle
            className="dx-ring__arc"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--teal)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ "--dx-c": circumference }}
          />
        )}
      </svg>
      <div className="dx-ring__text">
        {assessed ? (
          <>
            <strong>{score}%</strong>
            <small>Matching Score</small>
          </>
        ) : (
          <small>{emptyLabel}</small>
        )}
      </div>
    </div>
  );
}

function CardHead({ title, to, linkLabel = "View all" }) {
  return (
    <div className="card-head">
      <h2 className="card-title">{title}</h2>
      {to && (
        <Link to={to} className="link-small">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

function Stat({ icon, label, value, sub, tone = "teal", to }) {
  return (
    <Link to={to} className={`dx-stat dx-stat--${tone}`}>
      <span className="dx-stat__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="dx-stat__label">{label}</span>
      <strong className="dx-stat__value">{value}</strong>
      <span className="dx-stat__sub">{sub}</span>
    </Link>
  );
}

function Bar({ value, tone = "teal" }) {
  return (
    <span className={`dx-bar dx-bar--${tone}`} aria-hidden="true">
      <i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </span>
  );
}

function ExistingStudentDashboard({ careerGoal, hasAnalysis }) {
  const { user } = useApp();
  const trackId = normalizeTrackId(careerGoal);
  const viewedName = trackName(trackId);

  const skillsState = useSkillProfile(trackId, hasAnalysis);
  const matchesState = useMatches(hasAnalysis);
  const gapsState = useGaps(trackId, hasAnalysis);
  const roadmapState = useRoadmap(trackId, hasAnalysis);
  const roadmap = roadmapState.data;

  /* ----- Skills ----- */
  const allSkills = skillsState.profile?.skills ?? [];
  const ownedSkills = allSkills.filter((s) => s.confidence >= OWNED_CONFIDENCE);
  const weakSkills = allSkills.filter((s) => s.confidence < OWNED_CONFIDENCE);
  const weakCount = weakSkills.length;

  /* ----- Matches ----- */
  const matches = matchesState.data?.matches ?? [];
  const targetMatch = matches.find((m) => m.track_id === trackId) ?? null;
  const bestMatch = matches[0] ?? null;
  const topMatches = matches.slice(0, 3);
  const shownMatches =
    targetMatch && !topMatches.includes(targetMatch)
      ? [...topMatches, targetMatch]
      : topMatches;
  const score = hasAnalysis && targetMatch ? targetMatch.matching_score : null;

  /* ----- Gaps: gaps.json when the track has it, otherwise the gaps that
     the roadmap of the track already lists (same AI-team data). ----- */
  const gaps = useMemo(() => {
    if (gapsState.data) {
      return gapsState.data.gaps.map((gap) => ({
        id: gap.skill_id,
        name: gap.name,
        tier: gap.tier,
        demand: gap.market_demand_pct,
      }));
    }
    if (!roadmap) return [];
    return roadmap.steps
      .map((step) => {
        const gap = roadmap.gapById[step.skill_id];
        return {
          id: step.skill_id,
          name: step.name,
          tier: gap?.tier,
          demand: gap?.market_demand_pct,
        };
      })
      .sort(
        (a, b) =>
          tierRank(a.tier) - tierRank(b.tier) ||
          (b.demand ?? 0) - (a.demand ?? 0),
      );
  }, [gapsState.data, roadmap]);
  const totalGaps =
    gapsState.data?.total_gaps ?? (roadmap ? roadmap.steps.length : null);
  const gapCounts = { high: 0, important: 0, low: 0 };
  gaps.forEach((gap) => {
    gapCounts[tierToPriority(gap.tier)] += 1;
  });

  /* ----- Roadmap progress (same storage as the Roadmap page) ----- */
  const steps = useMemo(() => roadmap?.steps ?? [], [roadmap]);
  const initial = useMemo(
    () => steps.filter((s) => s.completed).map((s) => s.skill_id),
    [steps],
  );
  const { completed } = useRoadmapProgress(user?.email, trackId, initial);
  const doneSet = new Set(completed);
  const doneCount = steps.filter((s) => doneSet.has(s.skill_id)).length;
  const percent = steps.length
    ? Math.round((doneCount / steps.length) * 100)
    : 0;
  const currentStep = steps.find((s) => !doneSet.has(s.skill_id)) ?? null;
  const phases = [];
  steps.forEach((step) => {
    const last = phases[phases.length - 1];
    if (last && last.phase === step.phase) last.steps.push(step);
    else
      phases.push({ phase: step.phase, name: step.phase_name, steps: [step] });
  });

  const emptyLabel = hasAnalysis ? "Not in your top 5 matches" : "Not assessed";

  return (
    <div className="dx">
      {/* ===== Hero ===== */}
      <section className="dx-hero">
        <svg className="dx-hero__art" viewBox="0 0 520 260" aria-hidden="true">
          <path
            d="M10 220 C 120 240, 170 120, 270 140 S 420 40, 510 70"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="3"
            strokeDasharray="8 10"
            strokeLinecap="round"
          />
          <circle cx="270" cy="140" r="7" fill="var(--yellow)" />
          <circle cx="510" cy="70" r="7" fill="var(--teal)" />
        </svg>

        <div className="dx-hero__text">
          <p className="dx-hero__hello">
            Welcome back, {firstName(user?.name)}
          </p>
          <h2 className="dx-hero__title">{viewedName}</h2>
          <div className="dx-hero__tags">
            <span className="dx-pill">
              {hasAnalysis
                ? targetMatch
                  ? targetMatch.readiness_label
                  : matchesState.loading
                    ? "Loading..."
                    : "Not ranked yet"
                : "Not Assessed"}
            </span>
            {targetMatch && (
              <span className="dx-pill dx-pill--ghost">
                Rank #{targetMatch.rank} of {matches.length}
              </span>
            )}
          </div>
          <p className="dx-hero__lead">
            {!hasAnalysis
              ? "Add a CV or GitHub link to see your Matching Score. Not having one never means you have no skills."
              : currentStep
                ? `Your next step is ${currentStep.name}.`
                : steps.length
                  ? "You completed every skill on your roadmap."
                  : "The roadmap for this career is not available yet. You can still explore your matches and skills."}
          </p>
          <div className="dx-hero__actions">
            {!hasAnalysis ? (
              <>
                <Link to="/career-goal" className="btn btn--primary">
                  Add CV or GitHub
                </Link>
                <Link to="/roadmap" className="btn dx-btn-ghost">
                  Open Roadmap
                </Link>
              </>
            ) : steps.length ? (
              <>
                <Link to="/roadmap" className="btn btn--primary">
                  {currentStep ? "Continue learning" : "Open Roadmap"}
                </Link>
                <Link to="/skill-gaps" className="btn dx-btn-ghost">
                  See skill gaps
                </Link>
              </>
            ) : (
              <>
                <Link to="/career-matches" className="btn btn--primary">
                  See career matches
                </Link>
                <Link to="/skills" className="btn dx-btn-ghost">
                  See my skills
                </Link>
              </>
            )}
          </div>
        </div>

        <ScoreRing score={score} emptyLabel={emptyLabel} />
      </section>

      {/* ===== Stats ===== */}
      <div className="dx-stats">
        <Stat
          to="/skills"
          tone="teal"
          icon={<IconBook />}
          label="Skills you have"
          value={hasAnalysis && allSkills.length ? ownedSkills.length : "—"}
          sub={
            hasAnalysis && allSkills.length
              ? `${weakCount} more with weak evidence`
              : "Not assessed yet"
          }
        />
        <Stat
          to="/skill-gaps"
          tone="red"
          icon={<IconGaps />}
          label="Skill gaps"
          value={totalGaps ?? "—"}
          sub={
            totalGaps !== null
              ? `${gapCounts.high} High · ${gapCounts.important} Important · ${gapCounts.low} Low`
              : "Not available yet"
          }
        />
        <Stat
          to="/roadmap"
          tone="yellow"
          icon={<IconRoadmap />}
          label="Roadmap progress"
          value={steps.length ? `${percent}%` : "—"}
          sub={
            steps.length
              ? `${doneCount} of ${steps.length} skills completed`
              : "Not available yet"
          }
        />
        <Stat
          to="/career-matches"
          tone="navy"
          icon={<IconMatches />}
          label="Best career match"
          value={
            hasAnalysis && bestMatch ? `${bestMatch.matching_score}%` : "—"
          }
          sub={hasAnalysis && bestMatch ? bestMatch.track : "Not assessed yet"}
        />
      </div>

      {/* ===== Cards ===== */}
      <div className="dx-grid">
        <NotebookCard rings={6} className="dx-grid__roadmap">
          <CardHead
            title="Learning Progress"
            to="/roadmap"
            linkLabel="Open roadmap"
          />
          {roadmapState.loading ? (
            <p className="muted" role="status">
              Loading your roadmap...
            </p>
          ) : roadmapState.error ? (
            <p className="muted" role="alert">
              {roadmapState.error}
            </p>
          ) : !steps.length ? (
            <p className="muted">
              The roadmap for {viewedName} is not available yet
              {hasAnalysis ? "" : " without a CV or GitHub link"}.
            </p>
          ) : (
            <>
              <div className="dx-progress">
                <Bar value={percent} />
                <strong>{percent}%</strong>
              </div>
              <ul className="dx-phases">
                {phases.map((phase) => {
                  const done = phase.steps.filter((s) =>
                    doneSet.has(s.skill_id),
                  ).length;
                  const state =
                    done === phase.steps.length
                      ? "done"
                      : done > 0 || phase.steps.includes(currentStep)
                        ? "active"
                        : "todo";
                  return (
                    <li key={phase.phase} className={`dx-phase is-${state}`}>
                      <span className="dx-phase__num">{phase.phase}</span>
                      <span className="dx-phase__name">{phase.name}</span>
                      <span className="dx-phase__count">
                        {done}/{phase.steps.length}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {currentStep && (
                <div className="continue dx-continue">
                  <div>
                    <small>Continue learning</small>
                    <strong>{currentStep.name}</strong>
                  </div>
                  <Link to="/roadmap" className="btn btn--primary">
                    Continue
                  </Link>
                </div>
              )}
            </>
          )}
        </NotebookCard>

        <NotebookCard rings={6} className="dx-grid__matches">
          <CardHead title="Career Matches" to="/career-matches" />
          {!hasAnalysis ? (
            <p className="muted">
              Your matches appear once you add a CV or GitHub link.{" "}
              <Link to="/career-goal">Go to Career Goal</Link>
            </p>
          ) : matchesState.loading ? (
            <p className="muted" role="status">
              Loading your matches...
            </p>
          ) : matchesState.error ? (
            <p className="muted" role="alert">
              {matchesState.error}
            </p>
          ) : (
            <ul className="dx-matches">
              {shownMatches.map((match) => (
                <li key={match.track_id}>
                  <Link
                    to="/career-matches"
                    className={`dx-match${match.track_id === trackId ? " is-target" : ""}`}
                  >
                    <span className="dx-match__rank">#{match.rank}</span>
                    <span className="dx-match__body">
                      <span className="dx-match__name">
                        {match.track}
                        {match.track_id === trackId && <em>Your target</em>}
                      </span>
                      <Bar value={match.matching_score} />
                    </span>
                    <strong>{match.matching_score}%</strong>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </NotebookCard>

        <NotebookCard rings={5} className="dx-grid__gaps">
          <CardHead title="Skill Gaps" to="/skill-gaps" />
          {!hasAnalysis ? (
            <p className="muted">
              There is not enough evidence to find your gaps yet. Your roadmap
              is built from the career you selected.
            </p>
          ) : gapsState.loading || roadmapState.loading ? (
            <p className="muted" role="status">
              Loading your gaps...
            </p>
          ) : gapsState.error ? (
            <p className="muted" role="alert">
              {gapsState.error}
            </p>
          ) : !gaps.length ? (
            <p className="muted">
              Detailed skill gaps are not available for {viewedName} yet. You
              can still see them on{" "}
              <Link to="/career-matches">Career Matches</Link>.
            </p>
          ) : (
            <ul className="dx-gaps">
              {gaps.slice(0, 4).map((gap) => {
                const priority = tierToPriority(gap.tier);
                return (
                  <li key={gap.id}>
                    <Link to="/skill-gaps" className="dx-gap">
                      <span className="dx-gap__top">
                        <span className="dx-gap__name">{gap.name}</span>
                        <span className={`prio prio--${priority}`}>
                          {PRIORITY_LABELS[priority]}
                        </span>
                      </span>
                      <span className="dx-gap__demand">
                        <Bar
                          value={
                            typeof gap.demand === "number" ? gap.demand : 0
                          }
                          tone={priority === "high" ? "red" : "teal"}
                        />
                        <small>
                          {typeof gap.demand === "number"
                            ? `${gap.demand}% of job postings`
                            : "Demand not available"}
                        </small>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </NotebookCard>

        <NotebookCard rings={5} className="dx-grid__skills">
          <CardHead title="Your Skills" to="/skills" />
          {!hasAnalysis ? (
            <p className="muted">
              No skills detected yet. Not having a CV does not mean you have no
              skills — add a CV or GitHub link to get started.
            </p>
          ) : skillsState.loading ? (
            <p className="muted" role="status">
              Loading your skills...
            </p>
          ) : skillsState.error ? (
            <p className="muted" role="alert">
              {skillsState.error}
            </p>
          ) : ownedSkills.length ? (
            <>
              <ul className="chips">
                {ownedSkills.slice(0, 8).map((skill) => (
                  <li
                    key={skill.skill_id ?? skill.name}
                    className="chip chip--owned"
                  >
                    {skill.name}
                  </li>
                ))}
              </ul>
              <p className="muted">
                Showing {Math.min(8, ownedSkills.length)} of {allSkills.length}{" "}
                skills. Skills with weak evidence are listed on the Skills page.
              </p>
              {weakSkills.length > 0 && (
                <>
                  <h3 className="dx-sub">Needs more evidence</h3>
                  <ul className="chips dx-chips--weak">
                    {weakSkills.slice(0, 4).map((skill) => (
                      <li
                        key={skill.skill_id ?? skill.name}
                        className="chip chip--weak"
                      >
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          ) : (
            <p className="muted">
              No skills have strong enough evidence yet. See the Skills page for
              the full list.
            </p>
          )}
        </NotebookCard>
      </div>

      {hasAnalysis && (
        <p className="dx-note">
          Scores, gaps and roadmap steps are preview data until the analysis
          service is connected.
        </p>
      )}
    </div>
  );
}

function Dashboard() {
  const { careerGoal, cv, githubUrl } = useApp();
  const hasAnalysis = Boolean(cv || githubUrl);

  return (
    <>
      <header className="topbar">
        <h1 className="topbar__title">Dashboard</h1>
        <TargetChip trackId={careerGoal} inline />
      </header>
      <div className="page dx-page">
        {careerGoal ? (
          <ExistingStudentDashboard
            careerGoal={careerGoal}
            hasAnalysis={hasAnalysis}
          />
        ) : (
          <NewStudentDashboard />
        )}
      </div>
    </>
  );
}

export default Dashboard;
