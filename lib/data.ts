export interface NavLink {
  label: string;
  href: string;
  type: "route" | "anchor";
  badge?: string;
}

export interface Skill {
  name: string;
  category: string;
  level: number;
}

export const APP_NAME = "QE Command Center";
export const APP_TAGLINE = "Mission-Critical Quality Engineering";
export const CANDIDATE_NAME = "Rao Muhammad Ali";
export const CANDIDATE_ROLE = "SQA Engineer";
export const CANDIDATE_COMPANY = "DaticsAI";
export const CANDIDATE_EMAIL = "raoali@example.com";
export const CANDIDATE_LINKEDIN = "https://linkedin.com/in/rao-muhammad-ali";
export const CANDIDATE_GITHUB = "https://github.com/rao-muhammad-ali";

export const navLinks: NavLink[] = [
  {
    label: "Mission Control",
    href: "/",
    type: "route",
  },
  {
    label: "Automation Suite",
    href: "/automation",
    type: "route",
    badge: "LIVE",
  },
  {
    label: "Pipeline Gate",
    href: "/pipeline",
    type: "route",
  },
  {
    label: "Methodology",
    href: "/methodology",
    type: "route",
  },
];

export const skills: Skill[] = [
  { name: "Playwright", category: "Automation", level: 95 },
  { name: "Selenium", category: "Automation", level: 90 },
  { name: "JMeter", category: "Performance", level: 88 },
  { name: "Cypress", category: "Automation", level: 85 },
  { name: "Postman", category: "API Testing", level: 92 },
  { name: "REST Assured", category: "API Testing", level: 80 },
  { name: "Python", category: "Language", level: 88 },
  { name: "JavaScript", category: "Language", level: 85 },
  { name: "TypeScript", category: "Language", level: 82 },
  { name: "Java", category: "Language", level: 78 },
  { name: "Docker", category: "DevOps", level: 80 },
  { name: "GitHub Actions", category: "CI/CD", level: 85 },
  { name: "Jenkins", category: "CI/CD", level: 78 },
  { name: "JIRA", category: "Management", level: 90 },
  { name: "TestRail", category: "Management", level: 85 },
  { name: "Allure", category: "Reporting", level: 82 },
  { name: "K6", category: "Performance", level: 75 },
  { name: "Mutation Testing", category: "Advanced", level: 80 },
  { name: "Property-Based Testing", category: "Advanced", level: 72 },
  { name: "Chaos Engineering", category: "Advanced", level: 70 },
  { name: "SQL", category: "Database", level: 85 },
  { name: "MongoDB", category: "Database", level: 75 },
  { name: "BDD/Gherkin", category: "Methodology", level: 88 },
  { name: "TDD", category: "Methodology", level: 85 },
];

export const experience = [
  {
    role: "SQA Engineer",
    company: "DaticsAI",
    period: "2023 — Present",
    location: "Islamabad, Pakistan",
    description:
      "Leading quality engineering for the Veridat Data Marketplace platform. Architecting end-to-end test automation frameworks using Playwright and Python. Driving 98.7% test coverage across API, UI, and performance layers.",
    highlights: [
      "Built Playwright-based E2E suite covering 400+ test scenarios",
      "Reduced regression cycle from 8 hours to 45 minutes via parallel execution",
      "Implemented chaos engineering protocols reducing production incidents by 62%",
      "Designed JMeter load test plans sustaining 10,000 concurrent users",
      "Integrated Allure reporting into GitHub Actions CI/CD pipeline",
    ],
    tech: ["Playwright", "Python", "JMeter", "GitHub Actions", "Docker", "Allure"],
  },
  {
    role: "QA Engineer Intern",
    company: "TechVentures PK",
    period: "2022 — 2023",
    location: "Islamabad, Pakistan",
    description:
      "Developed manual and automated test strategies for fintech web applications. Executed regression, smoke, and exploratory testing cycles.",
    highlights: [
      "Authored 200+ test cases in TestRail for payment gateway flows",
      "Automated 60% of regression suite using Selenium and Java",
      "Identified 45 critical defects during UAT phase",
    ],
    tech: ["Selenium", "Java", "TestRail", "JIRA", "Postman"],
  },
];

export const education = [
  {
    degree: "Bachelor of Science in Computer Science",
    institution: "COMSATS University Islamabad",
    period: "2019 — 2023",
    grade: "3.6 GPA",
    focus: "Software Engineering, Algorithms, Database Systems",
  },
];

export const certifications = [
  {
    name: "ISTQB Foundation Level",
    issuer: "ISTQB",
    year: "2023",
    badge: "CTFL",
  },
  {
    name: "Playwright Advanced Automation",
    issuer: "Test Automation University",
    year: "2023",
    badge: "TAU",
  },
  {
    name: "AWS Cloud Practitioner",
    issuer: "Amazon Web Services",
    year: "2024",
    badge: "AWS",
  },
];

export const awards = [
  {
    title: "Best QA Innovation Award",
    org: "DaticsAI",
    year: "2024",
    description: "Recognized for chaos engineering implementation reducing P1 incidents by 62%.",
  },
  {
    title: "Dean's List",
    org: "COMSATS University",
    year: "2022",
    description: "Academic excellence in Computer Science program.",
  },
];

export const projects = [
  {
    name: "Veridat Data Marketplace",
    company: "DaticsAI",
    description:
      "Enterprise data marketplace platform connecting data providers and consumers. Full QA ownership across API, UI, and performance testing layers.",
    tech: ["Playwright", "Python", "JMeter", "Postman", "Docker"],
    metrics: {
      coverage: "98.7%",
      testCases: "400+",
      regressionTime: "45 min",
      concurrentUsers: "10,000",
    },
  },
];