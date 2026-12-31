// The three kinds of account and the page each one starts on.
// The real backend will send `role` with the signed-in user; until then
// the mock auth service decides it (see services/auth.js).
export const ROLES = {
  student: "student",
  university: "university",
  recruiter: "recruiter",
};

const HOME = {
  student: "/dashboard",
  university: "/university",
  recruiter: "/recruiter",
};

// Accounts saved before roles existed have no role: they are students.
export const roleOf = (user) => user?.role ?? ROLES.student;

export const homeFor = (role) => HOME[role] ?? HOME.student;
