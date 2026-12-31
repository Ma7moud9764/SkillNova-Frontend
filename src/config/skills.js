// Skill display constants in one place (they used to be repeated in
// several mock files).

// A skill counts as owned when confidence >= 0.6 (contract matching rules).
export const OWNED_CONFIDENCE = 0.6;

// Display names for the AI team's category keys.
export const CATEGORY_LABELS = {
  programming_language: "Programming Languages",
  database: "Databases",
  data_ml: "Data & Machine Learning",
  tools_platforms: "Tools & Platforms",
  web_frontend: "Web Frontend",
  framework_library: "Frameworks & Libraries",
  cloud_devops: "Cloud & DevOps",
  other_technical: "Other Technical",
  security: "Security",
};

export const LEVEL_RANK = { advanced: 3, intermediate: 2, beginner: 1 };

// Which Badge tone each level uses (tones come from the .tag styles).
export const LEVEL_TONE = {
  advanced: "done",
  intermediate: "progress",
  beginner: "muted",
};

export const SOURCE_LABELS = {
  cv: "CV",
  github: "GitHub",
  cv_and_github: "CV + GitHub",
};

// assessment_mode -> text shown to the student.
export const MODE_LABELS = {
  cv_only: "CV",
  github_only: "GitHub",
  cv_and_github: "CV & GitHub",
};
// Display names for the skill ids used in matches.json. The ids that also
// appear in skill_profile.json use the AI team's own names; the rest were
// written on the Frontend side (acronyms spelled out, never abbreviations).
// Replace with the names from the AI team when they send a skills catalog.
export const SKILL_NAMES = {
  machine_learning: "Machine Learning",
  python: "Python",
  sql: "SQL (Structured Query Language)",
  scikit_learn: "scikit-learn (Machine Learning Library)",
  data_visualization: "Data Visualization",
  git: "Git",
  artificial_intelligence: "Artificial Intelligence",
  data_science: "Data Science",
  statistics: "Statistics",
  algorithms: "Algorithms",
  data_analysis: "Data Analysis",
  deep_learning: "Deep Learning",
  nlp: "Natural Language Processing",
  pytorch: "PyTorch",
  r: "R",
  tensorflow: "TensorFlow",
  apache_spark: "Apache Spark",
  aws: "Amazon Web Services",
  cloud_computing: "Cloud Computing",
  llms: "Large Language Models",
  generative_ai: "Generative AI",
  azure: "Microsoft Azure",
  gcp: "Google Cloud Platform",
  big_data: "Big Data",
  agile: "Agile",
  java: "Java",
  computer_vision: "Computer Vision",
  cplusplus: "C++",
  data_pipelines: "Data Pipelines",
  tableau: "Tableau",
  apis: "APIs (Application Programming Interfaces)",
  etl: "ETL (Extract, Transform, Load)",
  data_warehousing: "Data Warehousing",
  data_modeling: "Data Modeling",
  snowflake: "Snowflake",
  scala: "Scala",
  data_quality: "Data Quality",
  databricks: "Databricks",
  ci_cd: "CI/CD (Continuous Integration and Delivery)",
  hadoop: "Hadoop",
  relational_databases: "Relational Databases",
  nosql: "NoSQL",
  apache_kafka: "Apache Kafka",
  redshift: "Amazon Redshift",
  power_bi: "Power BI",
  airflow: "Apache Airflow",
  sql_server: "Microsoft SQL Server",
  scalability: "Scalability",
  devops: "DevOps",
  aws_s3: "Amazon S3",
  business_intelligence: "Business Intelligence",
  microsoft_excel: "Microsoft Excel",
  javascript: "JavaScript",
  react: "React",
  code_review: "Code Review",
  csharp: "C#",
  web_development: "Web Development",
  kubernetes: "Kubernetes",
  ui_ux_design: "UI/UX Design",
  object_oriented_programming: "Object-Oriented Programming",
  docker: "Docker",
  typescript: "TypeScript",
  net: ".NET",
  microservices: "Microservices",
  debugging: "Debugging",
  html: "HTML (HyperText Markup Language)",
  linux: "Linux",
  rest_api: "REST API",
  containerization: "Containerization",
  sdlc: "Software Development Life Cycle",
  css: "CSS (Cascading Style Sheets)",
  angular: "Angular",
  unit_testing: "Unit Testing",
  version_control: "Version Control",
  system_design: "System Design",
  node_js: "Node.js",
  c: "C",
  design_patterns: "Design Patterns",
  spring_boot: "Spring Boot",
  jenkins: "Jenkins",
  postgresql: "PostgreSQL",
};

// Falls back to a readable version of the id if a skill is not in the list.
export const skillLabel = (id) =>
  SKILL_NAMES[id] ??
  id
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
// Priority shown to the student. The AI team's gaps.json sends a "tier":
// core -> High, important -> Important. The file has no example of a third
// tier, so any other tier is shown as Low.
export const PRIORITY_LABELS = {
  high: "High",
  important: "Important",
  low: "Low",
};

export const tierToPriority = (tier) =>
  tier === "core" ? "high" : tier === "important" ? "important" : "low";

// gaps.json status -> text for the student (the wording is ours; the
// meaning of each status is from status_definitions in the file).
export const GAP_STATUS_LABELS = {
  missing: "Missing",
  weak: "Weak evidence",
  insufficient_evidence: "Not assessed",
};
