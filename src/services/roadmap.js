import resourcesData from "../mocks/skill_resources.json";
import dataScience from "../mocks/roadmap/data_science_ml.json";
import backend from "../mocks/roadmap/backend_development.json";
import cyber from "../mocks/roadmap/cybersecurity.json";
import devops from "../mocks/roadmap/devops_cloud.json";
import frontend from "../mocks/roadmap/frontend_development.json";
import noInputDataScience from "../mocks/roadmap/no_inputs_data_science_ml.json";
import dataScienceGaps from "../mocks/roadmap/gaps/data_science_ml.json";
import backendGaps from "../mocks/roadmap/gaps/backend_development.json";
import cyberGaps from "../mocks/roadmap/gaps/cybersecurity.json";
import devopsGaps from "../mocks/roadmap/gaps/devops_cloud.json";
import frontendGaps from "../mocks/roadmap/gaps/frontend_development.json";
import noInputDataScienceGaps from "../mocks/roadmap/gaps/no_inputs_data_science_ml.json";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const ASSESSED = {
  data_science_ml: { roadmap: dataScience, gaps: dataScienceGaps },
  backend_development: { roadmap: backend, gaps: backendGaps },
  cybersecurity: { roadmap: cyber, gaps: cyberGaps },
  devops_cloud: { roadmap: devops, gaps: devopsGaps },
  frontend_development: { roadmap: frontend, gaps: frontendGaps },
};

const NOT_ASSESSED = {
  data_science_ml: {
    roadmap: noInputDataScience,
    gaps: noInputDataScienceGaps,
  },
};

const byKey = (list, key) =>
  Object.fromEntries(list.map((item) => [item[key], item]));

// The AI team sent a "no CV / no GitHub" sample for Data Science only. For
// the other tracks that have a sample, the same 10 tracked skills in the same
// order are used as the path from zero, and everything that described the
// sample student is replaced the way the AI team's own no-input sample does it:
//   status "insufficient_evidence" (shown as "Not assessed", never "Missing"),
//   no confidence, nothing completed, and the reason without "not found in".
// Market demand, order, phases and resources are the AI team's data.
// Remove this when the AI team sends the no-input samples for each track.
function fromScratch({ roadmap, gaps }) {
  const demand = Object.fromEntries(
    gaps.gaps.map((g) => [g.skill_id, g.market_demand_pct]),
  );
  const ranked = [...gaps.gaps]
    .sort((a, b) => b.market_demand_pct - a.market_demand_pct)
    .map((g, index) => ({
      ...g,
      status: "insufficient_evidence",
      student_confidence: null,
      evidence_class: null,
      priority_score: g.market_demand_pct,
      priority: index + 1,
    }));
  const name = roadmap.track;
  return {
    roadmap: {
      ...roadmap,
      assessment_mode: "none",
      readiness: "not_assessed",
      readiness_label: "Not Assessed",
      warnings: noInputDataScience.warnings,
      steps: roadmap.steps.map((step) => ({
        ...step,
        status: "insufficient_evidence",
        completed: false,
        reason: `Appears in ${demand[step.skill_id].toFixed(1)}% of ${name} job postings; your level was not assessed because no CV or GitHub data was provided.`,
      })),
    },
    gaps: {
      ...gaps,
      assessment_mode: "none",
      sources_checked: [],
      matching_score: null,
      readiness: "not_assessed",
      readiness_label: "Not Assessed",
      gaps: ranked,
    },
  };
}

export async function getRoadmap(trackId, assessed) {
  await wait(300);
  const sample = assessed
    ? ASSESSED[trackId]
    : (NOT_ASSESSED[trackId] ??
      (ASSESSED[trackId] ? fromScratch(ASSESSED[trackId]) : null));
  if (!sample) return null;
  return {
    ...sample.roadmap,
    steps: [...sample.roadmap.steps].sort((a, b) => a.order - b.order),
    gapById: byKey(sample.gaps.gaps, "skill_id"),
    resourceById: byKey(resourcesData.resources, "resource_id"),
  };
}
