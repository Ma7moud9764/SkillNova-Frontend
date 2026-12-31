import { useMemo, useState } from "react";
import Card from "../components/Card";
import PageHero from "../components/PageHero";
import ReadinessBadge from "../components/ReadinessBadge";
import { useCohort } from "../hooks/useCohort";
import { trackName } from "../config/tracks";
import { PRIORITY_LABELS, tierToPriority } from "../config/skills";
import "../styles/skills.css";
import "../styles/skillGaps.css";
import "../styles/university.css";

const READINESS_ORDER = [
  ["job_ready", "Job Ready"],
  ["nearly_ready", "Nearly Ready"],
  ["developing", "Developing"],
  ["not_ready", "Not Ready"],
  ["not_assessed", "Not Assessed"],
];

const average = (values) =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;

const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

function Overview({ students, tracks }) {
  const [track, setTrack] = useState("all");

  const assessed = students.filter((s) => s.assessed);
  const avgReadiness =
    Math.round(average(assessed.map((s) => s.matching_score)) * 10) / 10;
  const avgProgress = percent(
    students.reduce((sum, s) => sum + s.roadmap.completed, 0),
    students.reduce((sum, s) => sum + s.roadmap.total, 0),
  );

  const byTrack = tracks.map(({ track_id }) => {
    const list = students.filter((s) => s.track_id === track_id);
    const done = list.filter((s) => s.assessed);
    return {
      id: track_id,
      count: list.length,
      avg: done.length ? average(done.map((s) => s.matching_score)) : null,
    };
  });

  const levels = READINESS_ORDER.map(([key, label]) => ({
    key,
    label,
    count: students.filter((s) => s.readiness === key).length,
  }));

  // Common gaps: how many assessed students of a track miss each tracked
  // skill. Tier and market demand come from the AI team's gap files.
  const gaps = useMemo(() => {
    const rows = [];
    tracks
      .filter((t) => track === "all" || t.track_id === track)
      .forEach(({ track_id, required }) => {
        const group = students.filter(
          (s) => s.track_id === track_id && s.assessed,
        );
        required.forEach((skill) => {
          const missing = group.filter((s) =>
            s.missing_skill_ids.includes(skill.skill_id),
          ).length;
          if (missing) {
            rows.push({ ...skill, track_id, missing, of: group.length });
          }
        });
      });
    return rows
      .sort(
        (a, b) =>
          b.missing / b.of - a.missing / a.of ||
          b.market_demand_pct - a.market_demand_pct,
      )
      .slice(0, track === "all" ? 8 : 10);
  }, [students, tracks, track]);

  const table = useMemo(
    () =>
      students
        .filter((s) => track === "all" || s.track_id === track)
        .sort(
          (a, b) =>
            (b.matching_score ?? -1) - (a.matching_score ?? -1) ||
            a.name.localeCompare(b.name),
        ),
    [students, track],
  );

  return (
    <div className="uv">
      <PageHero
        hello="University dashboard"
        title="Student readiness"
        tags={[
          { text: `${students.length} students` },
          { text: `${assessed.length} assessed`, ghost: true },
          {
            text: `${students.length - assessed.length} not assessed yet`,
            ghost: true,
          },
        ]}
        lead="See how ready your students are, how they are spread over the tracks, and which skills most of them still miss."
        ring={{ score: Math.round(avgReadiness), label: "Avg Readiness Score" }}
      />

      <div className="uv-stats">
        <div className="stat">
          <small>Registered students</small>
          <strong>{students.length}</strong>
        </div>
        <div className="stat">
          <small>Assessed students</small>
          <strong>{assessed.length}</strong>
        </div>
        <div className="stat">
          <small>Avg Readiness Score</small>
          <strong>{avgReadiness}%</strong>
        </div>
        <div className="stat">
          <small>Avg roadmap progress</small>
          <strong>{avgProgress}%</strong>
        </div>
      </div>

      <div className="uv-two">
        <Card title="Students by track" rings={4}>
          <ul className="uv-bars">
            {byTrack.map((t) => (
              <li key={t.id}>
                <div className="uv-bars__top">
                  <strong>{trackName(t.id)}</strong>
                  <span>
                    {t.count} students ({percent(t.count, students.length)}%)
                  </span>
                </div>
                <div className="uv-meter" aria-hidden="true">
                  <span
                    style={{ width: `${percent(t.count, students.length)}%` }}
                  />
                </div>
                <small className="uv-bars__avg">
                  {t.avg === null
                    ? "No assessed students yet"
                    : `Avg Readiness Score ${t.avg.toFixed(1)}%`}
                </small>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Readiness levels" rings={4}>
          <div
            className="uv-levels"
            role="img"
            aria-label="Students by readiness level"
          >
            {levels.map((l) => (
              <span
                key={l.key}
                className={`is-${l.key}`}
                style={{ flexGrow: l.count }}
              />
            ))}
          </div>
          <ul className="uv-legend">
            {levels.map((l) => (
              <li key={l.key}>
                <i className={`is-${l.key}`} />
                <span>{l.label}</span>
                <strong>{l.count}</strong>
              </li>
            ))}
          </ul>
          <p className="uv-note">
            Students without a CV or GitHub analysis are Not Assessed. That
            never means they have no skills, and they are left out of the
            averages.
          </p>
        </Card>
      </div>

      <div className="filters" role="group" aria-label="Filter by track">
        <button
          type="button"
          className={`filter${track === "all" ? " is-active" : ""}`}
          onClick={() => setTrack("all")}
          aria-pressed={track === "all"}
        >
          All tracks <span>{students.length}</span>
        </button>
        {byTrack.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`filter${track === t.id ? " is-active" : ""}`}
            onClick={() => setTrack(t.id)}
            aria-pressed={track === t.id}
          >
            {trackName(t.id)} <span>{t.count}</span>
          </button>
        ))}
      </div>

      <Card title="Most common skill gaps" rings={4}>
        {gaps.length ? (
          <ul className="uv-gaps">
            {gaps.map((g) => {
              const priority = tierToPriority(g.tier);
              const share = percent(g.missing, g.of);
              return (
                <li key={`${g.track_id}-${g.skill_id}`} className="uv-gap">
                  <div className="uv-gap__main">
                    <strong>{g.name}</strong>
                    <span className={`prio prio--${priority}`}>
                      {PRIORITY_LABELS[priority]}
                    </span>
                    {track === "all" && <small>{trackName(g.track_id)}</small>}
                  </div>
                  <div className="uv-gap__stat">
                    <div className="uv-meter" aria-hidden="true">
                      <span style={{ width: `${share}%` }} />
                    </div>
                    <span>
                      Missing for {g.missing} of {g.of} assessed students (
                      {share}%)
                    </span>
                    <small>
                      Market demand {g.market_demand_pct.toFixed(1)}% of job
                      postings
                    </small>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="muted">No gaps to show for this track yet.</p>
        )}
      </Card>

      <Card title="Student progress" rings={4}>
        <div className="uv-table-wrap">
          <table className="uv-table">
            <thead>
              <tr>
                <th scope="col">Student</th>
                <th scope="col">Track</th>
                <th scope="col">Readiness</th>
                <th scope="col">Roadmap progress</th>
              </tr>
            </thead>
            <tbody>
              {table.map((s) => {
                const progress = percent(s.roadmap.completed, s.roadmap.total);
                return (
                  <tr key={s.student_id}>
                    <th scope="row">{s.name}</th>
                    <td>{trackName(s.track_id)}</td>
                    <td>
                      <span className="uv-ready">
                        {s.assessed && (
                          <strong>{s.matching_score.toFixed(1)}%</strong>
                        )}
                        <ReadinessBadge
                          readiness={s.readiness}
                          label={s.readiness_label}
                        />
                      </span>
                    </td>
                    <td>
                      <div className="uv-progress">
                        <div className="uv-meter" aria-hidden="true">
                          <span style={{ width: `${progress}%` }} />
                        </div>
                        <small>
                          {s.roadmap.completed} of {s.roadmap.total} skills
                        </small>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="uv-note">
          Roadmap progress is each student's own tracking and does not change
          their scores.
        </p>
      </Card>
    </div>
  );
}

export default function University() {
  const { data, loading, error, retry } = useCohort();

  return (
    <div className="page page--wide">
      {loading && (
        <Card title="Loading your students" rings={4}>
          <p className="muted" role="status">
            Loading your students...
          </p>
        </Card>
      )}
      {!loading && (error || !data) && (
        <Card title="Could not load your students" rings={4}>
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
      {data && <Overview students={data.students} tracks={data.tracks} />}
    </div>
  );
}
