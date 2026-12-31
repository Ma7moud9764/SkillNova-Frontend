// Preview skill profiles for tracks that have no contract sample yet.
// Only data_science_ml has a real sample (public/mock/skill_profile.json).
// Replace all of this with the real skill_profile from the backend.

const sk = (name, category, level, source, confidence, evidence) => ({
  name,
  category,
  level,
  source,
  confidence,
  evidence,
});

const strong = ([name, category]) =>
  sk(
    name,
    category,
    "intermediate",
    "cv_and_github",
    0.9,
    "Strong evidence in CV; Strong evidence on GitHub",
  );

export const TRACK_PREVIEWS = {
  cyber_student: {
    mode: "github_only",
    skills: [
      sk(
        "Python",
        "programming_language",
        "beginner",
        "github",
        0.75,
        "Port scanner and log-parsing scripts",
      ),
      sk(
        "Bash",
        "programming_language",
        "beginner",
        "github",
        0.7,
        "Hardening scripts",
      ),
      sk(
        "Linux",
        "cloud_devops",
        "beginner",
        "github",
        0.65,
        "Home-lab setup notes",
      ),
      sk(
        "Networking",
        "cloud_devops",
        "intermediate",
        "github",
        0.6,
        "Packet-analysis lab repository",
      ),
      sk(
        "Penetration Testing",
        "security",
        "beginner",
        "github",
        0.55,
        "CTF write-ups",
      ),
    ],
  },

  backend_java: {
    mode: "cv_and_github",
    skills: [
      sk(
        "Java",
        "programming_language",
        "intermediate",
        "cv_and_github",
        0.9,
        "Course projects + internship; 4 Java repositories",
      ),
      sk(
        "SQL (Structured Query Language)",
        "database",
        "intermediate",
        "cv",
        0.85,
        "Database course",
      ),
      sk("MySQL", "database", "beginner", "cv", 0.8, "Used in a project"),
      sk(
        "Spring Boot",
        "framework_library",
        "intermediate",
        "github",
        0.7,
        "Graduation project repository",
      ),
      sk(
        "Git",
        "tools_platforms",
        "beginner",
        "github",
        0.8,
        "10 repositories",
      ),
      sk(
        "REST API (Representational State Transfer)",
        "framework_library",
        "beginner",
        "cv",
        0.5,
        "Built a small API",
      ),
    ],
  },

  devops_mid: {
    mode: "cv_only",
    skills: [
      sk(
        "Linux",
        "cloud_devops",
        "intermediate",
        "cv",
        0.9,
        "3 years administration",
      ),
      sk(
        "Bash",
        "programming_language",
        "intermediate",
        "cv",
        0.85,
        "Automation scripts",
      ),
      sk(
        "Docker",
        "cloud_devops",
        "intermediate",
        "cv",
        0.8,
        "Containerized 2 apps",
      ),
      sk("Git", "tools_platforms", "intermediate", "cv", 0.9, "Daily use"),
      sk("Python", "programming_language", "beginner", "cv", 0.7, "Scripting"),
      sk(
        "Amazon Web Services (AWS)",
        "cloud_devops",
        "beginner",
        "cv",
        0.55,
        "EC2 and S3 labs",
      ),
      sk(
        "Continuous Integration & Continuous Delivery (CI/CD)",
        "cloud_devops",
        "beginner",
        "cv",
        0.45,
        "Listed in skills section",
      ),
    ],
  },

  frontend_junior: {
    mode: "cv_and_github",
    skills: [
      sk(
        "HTML (HyperText Markup Language)",
        "web_frontend",
        "intermediate",
        "cv_and_github",
        0.95,
        "Portfolio website; Portfolio repository",
      ),
      sk(
        "CSS (Cascading Style Sheets)",
        "web_frontend",
        "intermediate",
        "cv",
        0.9,
        "Portfolio website",
      ),
      sk(
        "JavaScript",
        "programming_language",
        "intermediate",
        "cv_and_github",
        0.85,
        "2 projects; 5 repositories",
      ),
      sk("Git", "tools_platforms", "beginner", "github", 0.8, "8 repositories"),
      sk(
        "React",
        "web_frontend",
        "beginner",
        "cv",
        0.5,
        "One tutorial project",
      ),
      sk(
        "TypeScript",
        "programming_language",
        "beginner",
        "cv",
        0.3,
        "Listed in skills section",
      ),
    ],
  },

  job_ready_frontend: {
    mode: "cv_and_github",
    skills: [
      ["JavaScript", "programming_language"],
      ["React", "web_frontend"],
      ["HTML (HyperText Markup Language)", "web_frontend"],
      ["CSS (Cascading Style Sheets)", "web_frontend"],
      ["User Interface & User Experience Design (UI/UX)", "web_frontend"],
      ["Web Development", "web_frontend"],
      ["Angular", "web_frontend"],
      ["Application Programming Interfaces (APIs)", "framework_library"],
      ["TypeScript", "programming_language"],
      ["Agile", "other_technical"],
      ["REST API (Representational State Transfer)", "framework_library"],
      ["Git", "tools_platforms"],
      ["Continuous Integration & Continuous Delivery (CI/CD)", "cloud_devops"],
      ["Java", "programming_language"],
      ["Amazon Web Services (AWS)", "cloud_devops"],
      ["Node.js", "framework_library"],
      ["Code Review", "other_technical"],
      ["Version Control", "tools_platforms"],
      ["Debugging", "other_technical"],
      ["SQL (Structured Query Language)", "database"],
      ["Accessibility", "web_frontend"],
      ["Azure", "cloud_devops"],
      ["Cloud Computing", "cloud_devops"],
      ["Redux", "web_frontend"],
      ["Vue.js", "web_frontend"],
      ["Scalability", "other_technical"],
      ["Unit Testing", "other_technical"],
    ].map(strong),
  },
};

// Which preview each approved track uses. "contract_sample" means the
// real contract file (public/mock/skill_profile.json).
export const TRACK_TO_PREVIEW = {
  backend_development: "backend_java",
  cybersecurity: "cyber_student",
  data_analysis_bi: "contract_sample",
  data_engineering: "contract_sample",
  data_science_ml: "contract_sample",
  devops_cloud: "devops_mid",
  frontend_development: "frontend_junior",
  full_stack_development: "job_ready_frontend",
  software_engineering: "backend_java",
};
