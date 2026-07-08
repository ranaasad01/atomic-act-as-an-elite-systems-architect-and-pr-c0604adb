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

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
  highlights: string[];
  tech: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  location: string;
  description: string;
  achievements: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface AwardItem {
  title: string;
  org: string;
  date: string;
  description: string;
}

// ─── App Constants ────────────────────────────────────────────────────────────

export const APP_NAME = "QE Command Center";
export const APP_TAGLINE = "Mission-Critical Quality Engineering";

// ─── Candidate Data ───────────────────────────────────────────────────────────

export const CANDIDATE_NAME = "Rao Muhammad Ali";
export const CANDIDATE_ROLE = "Software Quality Assurance Engineer";
export const CANDIDATE_COMPANY = "DaticsAI";
export const CANDIDATE_EMAIL = "raomali005@gmail.com";
export const CANDIDATE_PHONE = "(+92) 300-7228384";
export const CANDIDATE_LOCATION = "Lahore, Pakistan";
export const CANDIDATE_LINKEDIN = "https://linkedin.com/in/rao-muhammad-ali";
export const CANDIDATE_GITHUB = "https://github.com/rao-muhammad-ali";

// ─── Navigation ───────────────────────────────────────────────────────────────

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

// ─── Skills ───────────────────────────────────────────────────────────────────

export const skills: Skill[] = [
  { name: "Playwright", category: "Automation", level: 95 },
  { name: "Postman", category: "API Testing", level: 92 },
  { name: "JMeter", category: "Performance", level: 88 },
  { name: "Selenium", category: "Automation", level: 85 },
  { name: "Cypress", category: "Automation", level: 80 },
  { name: "Python", category: "Language", level: 82 },
  { name: "TypeScript", category: "Language", level: 80 },
  { name: "JavaScript", category: "Language", level: 85 },
  { name: "Docker", category: "DevOps", level: 75 },
  { name: "GitHub Actions", category: "CI/CD", level: 80 },
  { name: "Jenkins", category: "CI/CD", level: 72 },
  { name: "JIRA", category: "Management", level: 88 },
  { name: "ClickUp", category: "Management", level: 90 },
  { name: "TestRail", category: "Management", level: 82 },
  { name: "Allure", category: "Reporting", level: 78 },
  { name: "K6", category: "Performance", level: 70 },
  { name: "Mutation Testing", category: "Advanced", level: 75 },
  { name: "Property-Based Testing", category: "Advanced", level: 70 },
  { name: "Chaos Engineering", category: "Advanced", level: 68 },
  { name: "SQL/MySQL", category: "Database", level: 82 },
  { name: "MongoDB", category: "Database", level: 75 },
  { name: "BDD/Gherkin", category: "Methodology", level: 85 },
  { name: "TDD", category: "Methodology", level: 80 },
  { name: "HTML", category: "Frontend", level: 88 },
  { name: "CSS", category: "Frontend", level: 85 },
  { name: "Git", category: "DevOps", level: 88 },
];

// ─── Experience ───────────────────────────────────────────────────────────────

export const experience: ExperienceItem[] = [
  {
    role: "Software Quality Assurance Engineer",
    company: "DaticsAI",
    period: "Oct 2025 – Present",
    location: "Lahore, Pakistan",
    description:
      "Validated API request/response behavior, data integrity, and error handling. Conducted desktop testing across macOS, Linux, and Windows. Executed manual web and mobile testing (functional, UI, usability). Implemented E2E test automation using Playwright for critical flows, regression coverage, and UI validation.",
    highlights: [
      "Validated API request/response behavior, data integrity, and error handling across Veridat Data Marketplace",
      "Conducted desktop testing across macOS, Linux, and Windows platforms",
      "Executed manual web and mobile testing — functional, UI, and usability",
      "Implemented E2E test automation using Playwright for critical flows, regression coverage, and UI validation",
      "Tested complex workflows: large file uploads, folder handling, cloud imports (Google Drive, OneDrive), download integrity, malware scanning, and encryption/decryption",
      "Validated Stripe payment, KYC flows, seller/buyer onboarding, and admin validations",
      "Verified security: OTP verification, session handling, and role-based access control (RBAC)",
      "Tested real-time buyer/seller chat, message ordering, and transactional email/notification workflows",
      "Tracked and verified issues using ClickUp",
    ],
    tech: ["Playwright", "Postman", "JMeter", "ClickUp", "Git", "MySQL", "MongoDB"],
  },
  {
    role: "SQA Engineer Intern",
    company: "DaticsAI",
    period: "Prior to Oct 2025",
    location: "Lahore, Pakistan",
    description:
      "Conducted manual web/mobile testing, Postman API testing, test case authoring, and bug reporting.",
    highlights: [
      "Conducted manual web and mobile testing across multiple projects",
      "Performed Postman API testing for REST endpoints",
      "Authored comprehensive test cases covering functional and regression scenarios",
      "Reported and tracked bugs through the full defect lifecycle",
    ],
    tech: ["Postman", "JIRA", "ClickUp", "Git"],
  },
  {
    role: "Front-End Developer Intern",
    company: "Tech Hero",
    period: "June 2024 – June 2025",
    location: "Pakistan",
    description:
      "Built responsive web applications using HTML, CSS, JavaScript, and jQuery.",
    highlights: [
      "Built responsive web applications using HTML, CSS, JavaScript, and jQuery",
      "Collaborated with design and backend teams to deliver pixel-perfect UI implementations",
      "Optimized front-end performance and cross-browser compatibility",
    ],
    tech: ["HTML", "CSS", "JavaScript", "jQuery"],
  },
];

// ─── Education ────────────────────────────────────────────────────────────────

export const education: EducationItem[] = [
  {
    degree: "BS in Software Engineering",
    institution: "COMSATS University Islamabad",
    period: "Feb 2021 – Mar 2025",
    location: "Islamabad, Pakistan",
    description:
      "Bachelor of Science in Software Engineering with focus on software quality, testing methodologies, and full-stack development.",
    achievements: [
      "Junior Vice President – Skill Development Society, CUI",
      "Organized E-commerce & Financial Literacy Session (Oct 2023)",
      "Joint Secretary – CUI Sports Society",
      "Organized university-wide sports events",
    ],
  },
];

// ─── Certifications ───────────────────────────────────────────────────────────

export const certifications: CertificationItem[] = [
  {
    title: "Junior Vice President – Skill Development Society",
    issuer: "COMSATS University Islamabad (CUI)",
    date: "Oct 2023",
    description:
      "Organized the E-commerce & Financial Literacy Session for students at CUI, fostering entrepreneurial and financial skills.",
  },
  {
    title: "Joint Secretary – CUI Sports Society",
    issuer: "COMSATS University Islamabad (CUI)",
    date: "2022 – 2024",
    description:
      "Organized and managed university-wide sports events, coordinating logistics and participation across departments.",
  },
  {
    title: "English Works Program",
    issuer: "U.S. Embassy, Pakistan",
    date: "2023",
    description:
      "Completed a 6-month intensive English language and professional communication program sponsored by the U.S. Embassy in Pakistan.",
  },
];

// ─── Awards ───────────────────────────────────────────────────────────────────

export const awards: AwardItem[] = [
  {
    title: "E-commerce & Financial Literacy Session Organizer",
    org: "Skill Development Society, COMSATS University Islamabad",
    date: "Oct 2023",
    description:
      "Led the organization of a campus-wide session on e-commerce and financial literacy as Junior Vice President of the Skill Development Society.",
  },
  {
    title: "University Sports Event Coordinator",
    org: "CUI Sports Society, COMSATS University Islamabad",
    date: "2022 – 2024",
    description:
      "Served as Joint Secretary of the CUI Sports Society, successfully organizing multiple inter-departmental sports events.",
  },
  {
    title: "English Works Program Graduate",
    org: "U.S. Embassy, Pakistan",
    date: "2023",
    description:
      "Successfully completed the 6-month U.S. Embassy-sponsored English Works Program, enhancing professional communication skills.",
  },
];
