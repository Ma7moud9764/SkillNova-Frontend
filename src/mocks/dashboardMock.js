// Temporary Frontend-only data for the "existing student" Dashboard.
// Replace with the AI team's matches.json / gaps.json / roadmap.json later.
// matching_score is null (never 0) when there is no CV / GitHub data.

export const dashboardMock = {
  matching_score: 72,
  readiness: "nearly_ready",
  skillGaps: [
    { name: "Advanced Excel", status: "missing", priority: "high" },
    { name: "Data Visualization", status: "weak", priority: "medium" },
    { name: "Statistics", status: "missing", priority: "low" },
  ],
  roadmap: [
    { id: 1, title: "Foundations of Data", status: "completed" },
    { id: 2, title: "Excel for Analysis", status: "in_progress" },
    { id: 3, title: "SQL Basics", status: "not_started" },
    { id: 4, title: "Data Visualization", status: "not_started" },
    { id: 5, title: "Capstone Project", status: "not_started" },
  ],
};

export const READINESS_LABELS = {
  job_ready: "Job Ready",
  nearly_ready: "Nearly Ready",
  developing: "Developing",
  not_ready: "Not Ready",
  not_assessed: "Not Assessed",
};

export const STATUS_LABELS = {
  completed: "Completed",
  in_progress: "In Progress",
  not_started: "Not Started",
};
