// Mock API client for the University and Recruiter dashboards. The pages
// only call getCohort(); when the backend is ready, replace its body with a
// real request (the shape is described in mocks/cohortMock.js).
import { COHORT } from "../mocks/cohortMock";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getCohort() {
  await wait(300);
  return COHORT;
}
