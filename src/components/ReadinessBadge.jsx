import Badge from "./Badge";

// Readiness values come from matches.json (scoring_rules.readiness).
const TONES = {
  job_ready: "done",
  nearly_ready: "progress",
  developing: "info",
  not_ready: "muted",
  not_assessed: "muted",
};

function ReadinessBadge({ readiness, label }) {
  return <Badge tone={TONES[readiness] ?? "muted"}>{label}</Badge>;
}

export default ReadinessBadge;
