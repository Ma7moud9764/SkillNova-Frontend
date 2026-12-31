import { useEffect, useMemo, useRef, useState } from "react";
import Badge from "../components/Badge";
import Card from "../components/Card";
import MatchRing from "../components/MatchRing";
import PageHero from "../components/PageHero";
import ReadinessBadge from "../components/ReadinessBadge";
import { IconClose } from "../components/Icons";
import { useCohort } from "../hooks/useCohort";
import { trackName } from "../config/tracks";
import { LEVEL_TONE } from "../config/skills";
import platformsData from "../mocks/platforms.json";
import "../styles/recruiter.css";

// Minimum Readiness Score choices. 30 / 55 / 75 are the thresholds of
// matches.json scoring_rules.readiness.
const MIN_SCORES = [
  { value: 0, label: "Any score" },
  { value: 30, label: "30% or more (Developing)" },
  { value: 55, label: "55% or more (Nearly Ready)" },
  { value: 75, label: "75% or more (Job Ready)" },
];

const cap = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

// Verification status badge. `status` is null when there is no link.
function VerifyBadge({ status }) {
  return status === "verified" ? (
    <Badge tone="done">Verified</Badge>
  ) : (
    <Badge tone="muted">Not verified</Badge>
  );
}

function ProfileLink({ label, url, status, emptyText }) {
  return (
    <li className="rc-link">
      <div>
        <strong>{label}</strong>
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer">
            {url.replace(/^https:\/\//, "")}
          </a>
        ) : (
          <span className="muted">{emptyText}</span>
        )}
      </div>
      {url && <VerifyBadge status={status} />}
    </li>
  );
}

// Side panel with the full candidate profile.
function CandidatePanel({ student, onClose }) {
  const closeButton = useRef(null);
  const platform = platformsData.platforms.find(
    (p) => p.platform_id === student.platform_id,
  );

  useEffect(() => {
    closeButton.current?.focus();
  }, [student.student_id]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const skills = [...student.skills].sort(
    (a, b) => b.confidence - a.confidence,
  );

  return (
    <aside
      className="rc-panel"
      role="dialog"
      aria-label={`${student.name} profile`}
    >
      <header className="rc-panel__head">
        <span className="rc-avatar rc-avatar--big">
          {initials(student.name)}
        </span>
        <div>
          <h2>{student.name}</h2>
          <p>{trackName(student.track_id)}</p>
        </div>
        <button
          ref={closeButton}
          type="button"
          className="rc-panel__close"
          onClick={onClose}
          aria-label="Close profile"
        >
          <IconClose width={18} height={18} />
        </button>
      </header>

      <div className="rc-panel__score">
        <MatchRing score={student.matching_score} />
        <div>
          <span>Readiness Score</span>
          <ReadinessBadge
            readiness={student.readiness}
            label={student.readiness_label}
          />
        </div>
      </div>

      <section className="rc-panel__section">
        <h3>Skills ({skills.length})</h3>
        <ul className="rc-skills">
          {skills.map((skill) => (
            <li key={skill.skill_id}>
              <div className="rc-skills__top">
                <strong>{skill.name}</strong>
                <Badge tone={LEVEL_TONE[skill.level]}>{cap(skill.level)}</Badge>
              </div>
              <div className="rc-skills__conf">
                <div className="rc-meter" aria-hidden="true">
                  <span
                    style={{ width: `${Math.round(skill.confidence * 100)}%` }}
                  />
                </div>
                <small>{Math.round(skill.confidence * 100)}%</small>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rc-panel__section">
        <h3>Profiles</h3>
        <ul className="rc-links">
          <ProfileLink
            label="GitHub"
            url={student.github_url}
            status={student.verification.github}
            emptyText="No GitHub link added"
          />
          <ProfileLink
            label={platform?.name ?? "Learning platform"}
            url={student.platform_url}
            status={student.verification.platform}
            emptyText="No learning platform profile linked"
          />
        </ul>
      </section>

      <section className="rc-panel__section">
        <h3>Roadmap progress</h3>
        <div className="rc-meter" aria-hidden="true">
          <span
            style={{
              width: `${percent(student.roadmap.completed, student.roadmap.total)}%`,
            }}
          />
        </div>
        <p className="rc-panel__small">
          {student.roadmap.completed} of {student.roadmap.total} skills
          completed
        </p>
      </section>
    </aside>
  );
}

function Search({ students, notAssessed }) {
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("all");
  const [minScore, setMinScore] = useState(0);
  const [required, setRequired] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const tracks = useMemo(
    () => [...new Set(students.map((s) => s.track_id))],
    [students],
  );

  // Skill filters: the most common skills among the candidates of the
  // chosen track.
  const skillOptions = useMemo(() => {
    const counts = new Map();
    students
      .filter((s) => track === "all" || s.track_id === track)
      .forEach((s) =>
        s.skills.forEach((skill) => {
          const entry = counts.get(skill.skill_id) ?? { ...skill, count: 0 };
          entry.count += 1;
          counts.set(skill.skill_id, entry);
        }),
      );
    return [...counts.values()]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 12);
  }, [students, track]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students
      .filter((s) => track === "all" || s.track_id === track)
      .filter((s) => s.matching_score >= minScore)
      .filter((s) =>
        required.every((id) => s.skills.some((skill) => skill.skill_id === id)),
      )
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.skills.some((skill) => skill.name.toLowerCase().includes(q)),
      )
      .sort((a, b) => b.matching_score - a.matching_score);
  }, [students, track, minScore, required, query]);

  const selected = results.find((s) => s.student_id === selectedId) ?? null;
  const avg = results.length
    ? Math.round(
        results.reduce((sum, s) => sum + s.matching_score, 0) / results.length,
      )
    : null;
  const filtered =
    query || track !== "all" || minScore || required.length ? true : false;

  const reset = () => {
    setQuery("");
    setTrack("all");
    setMinScore(0);
    setRequired([]);
  };

  const toggleSkill = (id) =>
    setRequired((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );

  return (
    <div className={`rc${selected ? " has-panel" : ""}`}>
      <PageHero
        hello="Recruiter dashboard"
        title="Find your next candidate"
        tags={[
          { text: `${students.length} candidates` },
          { text: `${notAssessed} not assessed yet`, ghost: true },
        ]}
        lead="Search by track, minimum Readiness Score and required skills, then open a profile to see the full skills and verified links."
        ring={{
          score: avg,
          label: "Avg Readiness (results)",
          emptyLabel: "No results",
        }}
      />

      <Card title="Search and filter" rings={4}>
        <div className="rc-filters">
          <label className="rc-field rc-field--wide">
            <span>Search</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name or skill"
              maxLength={60}
            />
          </label>
          <label className="rc-field">
            <span>Track</span>
            <select
              value={track}
              onChange={(e) => {
                setTrack(e.target.value);
                setRequired([]);
              }}
            >
              <option value="all">All tracks</option>
              {tracks.map((id) => (
                <option key={id} value={id}>
                  {trackName(id)}
                </option>
              ))}
            </select>
          </label>
          <label className="rc-field">
            <span>Minimum Readiness Score</span>
            <select
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
            >
              {MIN_SCORES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="rc-skillfilter">
          <span id="rc-required">
            Required skills (candidate must have all)
          </span>
          <div className="filters" role="group" aria-labelledby="rc-required">
            {skillOptions.map((skill) => (
              <button
                key={skill.skill_id}
                type="button"
                className={`filter${required.includes(skill.skill_id) ? " is-active" : ""}`}
                onClick={() => toggleSkill(skill.skill_id)}
                aria-pressed={required.includes(skill.skill_id)}
              >
                {skill.name}
              </button>
            ))}
          </div>
        </div>

        {filtered && (
          <button type="button" className="rc-reset" onClick={reset}>
            Clear filters
          </button>
        )}
      </Card>

      <div className="rc-results-head" role="status">
        <strong>
          {results.length} {results.length === 1 ? "candidate" : "candidates"}
        </strong>
        <span>sorted by Readiness Score</span>
      </div>

      {results.length ? (
        <ul className="rc-list">
          {results.map((s) => {
            const top = [...s.skills]
              .sort((a, b) => b.confidence - a.confidence)
              .slice(0, 4);
            return (
              <li key={s.student_id}>
                <button
                  type="button"
                  className={`rc-card${s.student_id === selectedId ? " is-selected" : ""}`}
                  onClick={() =>
                    setSelectedId((id) =>
                      id === s.student_id ? null : s.student_id,
                    )
                  }
                  aria-pressed={s.student_id === selectedId}
                >
                  <span className="rc-avatar">{initials(s.name)}</span>
                  <span className="rc-card__main">
                    <strong>{s.name}</strong>
                    <small>{trackName(s.track_id)}</small>
                    <span className="rc-chips">
                      {top.map((skill) => (
                        <span
                          key={skill.skill_id}
                          className={`rc-chip${required.includes(skill.skill_id) ? " is-match" : ""}`}
                        >
                          {skill.name}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="rc-card__side">
                    <strong className="rc-card__score">
                      {s.matching_score.toFixed(1)}%
                    </strong>
                    <ReadinessBadge
                      readiness={s.readiness}
                      label={s.readiness_label}
                    />
                    <small>
                      Roadmap {s.roadmap.completed}/{s.roadmap.total}
                    </small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <Card title="No candidates match" rings={4}>
          <p className="muted">
            Try a lower minimum score or fewer required skills.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--small"
            style={{ marginTop: 18 }}
            onClick={reset}
          >
            Clear filters
          </button>
        </Card>
      )}

      <p className="rc-note">
        Only assessed students are listed, because a student without a CV or
        GitHub analysis cannot be matched yet. That never means they have no
        skills.
      </p>

      {selected && (
        <CandidatePanel
          student={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

export default function Recruiter() {
  const { data, loading, error, retry } = useCohort();
  const assessed = data?.students.filter((s) => s.assessed) ?? [];

  return (
    <div className="page page--wide">
      {loading && (
        <Card title="Loading candidates" rings={4}>
          <p className="muted" role="status">
            Loading candidates...
          </p>
        </Card>
      )}
      {!loading && (error || !data) && (
        <Card title="Could not load candidates" rings={4}>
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
      )}
      {data && (
        <Search
          students={assessed}
          notAssessed={data.students.length - assessed.length}
        />
      )}
    </div>
  );
}
