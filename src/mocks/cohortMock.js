// PLACEHOLDER DATA for the University and Recruiter dashboards.
// The AI team's files describe ONE student at a time. There is no cohort
// file yet, so this mock builds a small cohort of made-up students.
//
// What is real: the 10 tracked skills of each track (names, tier and
// market_demand_pct come from mocks/roadmap/gaps/*.json), and the scoring
// formula and thresholds (matches.json scoring_rules).
// What is made up: the students, their names, which skills they own,
// roadmap progress, the GitHub / platform usernames and the verification
// status. Replace this file with the backend response when it is ready.
import backendGaps from "./roadmap/gaps/backend_development.json";
import frontendGaps from "./roadmap/gaps/frontend_development.json";
import dataScienceGaps from "./roadmap/gaps/data_science_ml.json";
import { skillLabel } from "../config/skills";

// profile_url_template of the platforms (platforms.json): only GitHub and
// Kaggle have one today.
const PLATFORM_URLS = {
  github: (username) => `https://github.com/${username}`,
  kaggle: (username) => `https://www.kaggle.com/${username}`,
};

const ROADMAP_STEPS = 10;
const EVIDENCE_WEIGHT = { cv_and_github: 1, github_only: 0.75, cv_only: 0.6 };

const trackOf = (file) =>
  file.gaps.map((g) => ({
    skill_id: g.skill_id,
    name: g.name,
    tier: g.tier,
    market_demand_pct: g.market_demand_pct,
  }));

export const TRACK_REQUIRED = {
  data_science_ml: trackOf(dataScienceGaps),
  frontend_development: trackOf(frontendGaps),
  backend_development: trackOf(backendGaps),
};

// [id, name, track, mode, owned required skills (positions in the list),
//  other skills, roadmap steps done]
// mode null = no CV / GitHub analysis yet ("not assessed").
const ROWS = [
  [
    "101",
    "Omar Khaled",
    "data_science_ml",
    "cv_and_github",
    [0, 1, 2, 3, 4, 5, 6, 7],
    ["python", "sql", "machine_learning"],
    8,
  ],
  [
    "102",
    "Salma Hassan",
    "data_science_ml",
    "cv_and_github",
    [0, 1, 2, 3, 5],
    ["python", "sql", "data_visualization"],
    5,
  ],
  [
    "103",
    "Youssef Adel",
    "data_science_ml",
    "github_only",
    [0, 2, 3],
    ["python", "git"],
    3,
  ],
  ["104", "Mariam Samir", "data_science_ml", "cv_only", [1, 4, 8], ["sql"], 1],
  [
    "105",
    "Karim Nabil",
    "data_science_ml",
    "cv_and_github",
    [0, 1, 2, 3, 4],
    ["python", "scikit_learn", "git"],
    6,
  ],
  [
    "106",
    "Nour Ibrahim",
    "data_science_ml",
    "github_only",
    [0, 1, 2, 3, 4, 5, 9],
    ["python", "machine_learning"],
    7,
  ],
  ["107", "Hana Mostafa", "data_science_ml", "cv_only", [0, 1], ["python"], 0],
  ["108", "Ahmed Tarek", "data_science_ml", null, [], [], 0],
  ["109", "Laila Fathy", "data_science_ml", null, [], [], 2],
  [
    "110",
    "Mostafa Ali",
    "frontend_development",
    "cv_and_github",
    [0, 1, 3, 4, 5, 6],
    ["html", "css", "javascript"],
    6,
  ],
  [
    "111",
    "Dina Wael",
    "frontend_development",
    "cv_and_github",
    [0, 1, 2, 3, 4, 5, 6, 7],
    ["html", "css", "typescript", "git"],
    9,
  ],
  [
    "112",
    "Ali Hossam",
    "frontend_development",
    "github_only",
    [1, 4],
    ["html", "css"],
    2,
  ],
  [
    "113",
    "Farida Magdy",
    "frontend_development",
    "cv_only",
    [0, 4, 5],
    ["html", "javascript"],
    3,
  ],
  [
    "114",
    "Hassan Ezzat",
    "frontend_development",
    "cv_and_github",
    [0, 1, 4],
    ["html", "css", "git"],
    4,
  ],
  [
    "115",
    "Rana Sherif",
    "frontend_development",
    "github_only",
    [0, 1, 2, 3, 4, 6],
    ["html", "css", "javascript"],
    5,
  ],
  ["116", "Tamer Gamal", "frontend_development", null, [], [], 0],
  [
    "117",
    "Yara Emad",
    "frontend_development",
    "cv_only",
    [1, 2, 4, 5, 6],
    ["html", "css"],
    4,
  ],
  [
    "118",
    "Khaled Saad",
    "backend_development",
    "cv_and_github",
    [0, 1, 2, 3, 4, 5],
    ["sql", "postgresql", "git"],
    6,
  ],
  [
    "119",
    "Menna Raafat",
    "backend_development",
    "github_only",
    [0, 2, 6],
    ["node_js", "git"],
    2,
  ],
  [
    "120",
    "Adham Fouad",
    "backend_development",
    "cv_and_github",
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    ["java", "docker", "sql", "git"],
    10,
  ],
  ["121", "Sara Lotfy", "backend_development", "cv_only", [2], ["sql"], 1],
  [
    "122",
    "Zeyad Anwar",
    "backend_development",
    "github_only",
    [0, 2, 3, 5],
    ["java", "git"],
    3,
  ],
  [
    "123",
    "Heba Nasser",
    "backend_development",
    "cv_and_github",
    [0, 1, 2],
    ["node_js", "sql", "git"],
    4,
  ],
  ["124", "Bassem Rizk", "backend_development", null, [], [], 0],
];

// Same thresholds as matches.json scoring_rules.readiness.
const READINESS_LABELS = {
  job_ready: "Job Ready",
  nearly_ready: "Nearly Ready",
  developing: "Developing",
  not_ready: "Not Ready",
  not_assessed: "Not Assessed",
};

function readinessOf(score, missingCore) {
  if (score === null) return "not_assessed";
  if (score >= 75 && !missingCore) return "job_ready";
  if (score >= 55) return "nearly_ready";
  if (score >= 30) return "developing";
  return "not_ready";
}

const levelOf = (confidence) =>
  confidence >= 0.85
    ? "advanced"
    : confidence >= 0.7
      ? "intermediate"
      : "beginner";

function buildStudent(
  [id, name, trackId, mode, ownedPos, extras, done],
  index,
) {
  const required = TRACK_REQUIRED[trackId];
  const base = { student_id: `demo-${id}`, name, track_id: trackId };
  const roadmap = { completed: done, total: ROADMAP_STEPS };

  if (!mode) {
    return {
      ...base,
      assessed: false,
      assessment_mode: null,
      matching_score: null,
      readiness: "not_assessed",
      readiness_label: READINESS_LABELS.not_assessed,
      skills: [],
      missing_skill_ids: [],
      roadmap,
      github_url: null,
      platform_id: null,
      platform_url: null,
      verification: { github: null, platform: null },
    };
  }

  // Made-up confidence between 0.60 and 0.95 for every owned skill.
  const conf = (n) => 0.6 + ((index * 7 + n * 13) % 36) / 100;
  const owned = ownedPos.map((pos) => required[pos]);
  const ownedIds = new Set(owned.map((s) => s.skill_id));
  const skills = [
    ...owned.map((s, n) => ({
      skill_id: s.skill_id,
      name: s.name,
      confidence: conf(n),
    })),
    ...extras.map((skill_id, n) => ({
      skill_id,
      name: skillLabel(skill_id),
      confidence: conf(n + 20),
    })),
  ].map((s) => ({ ...s, level: levelOf(s.confidence), source: mode }));

  // matching_score = 100 x sum(weight x evidence_weight of owned skills)
  //                  / sum(weights of all required skills)
  const total = required.reduce((sum, s) => sum + s.market_demand_pct, 0);
  const earned = owned.reduce((sum, s) => sum + s.market_demand_pct, 0);
  const score =
    Math.round(((100 * earned * EVIDENCE_WEIGHT[mode]) / total) * 10) / 10;

  const missing = required.filter((s) => !ownedIds.has(s.skill_id));
  const missingCore = missing.some((s) => s.tier === "core");
  const readiness = readinessOf(score, missingCore);
  const hasGithub = mode !== "cv_only";
  const hasPlatform = trackId === "data_science_ml" && hasGithub;

  return {
    ...base,
    assessed: true,
    assessment_mode: mode,
    matching_score: score,
    readiness,
    readiness_label: READINESS_LABELS[readiness],
    skills,
    missing_skill_ids: missing.map((s) => s.skill_id),
    roadmap,
    github_url: hasGithub ? PLATFORM_URLS.github(`skillnova-demo-${id}`) : null,
    platform_id: hasPlatform ? "kaggle" : null,
    platform_url: hasPlatform
      ? PLATFORM_URLS.kaggle(`skillnova-demo-${id}`)
      : null,
    // Made-up verification status. The backend will define the real one.
    verification: {
      github: hasGithub
        ? index % 3 === 0
          ? "not_verified"
          : "verified"
        : null,
      platform: hasPlatform
        ? index % 2 === 0
          ? "verified"
          : "not_verified"
        : null,
    },
  };
}

export const COHORT = {
  students: ROWS.map(buildStudent),
  tracks: Object.entries(TRACK_REQUIRED).map(([track_id, required]) => ({
    track_id,
    required,
  })),
};
