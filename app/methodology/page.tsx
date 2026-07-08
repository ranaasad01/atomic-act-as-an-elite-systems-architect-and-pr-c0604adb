"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { FlaskConical, GitBranch, Terminal, Zap, Shield, Activity, CheckCircle, AlertCircle, ChevronRight, Code2, BookOpen, Award, Clock, MapPin, ExternalLink, Star, Cpu, BarChart3, Layers, Database } from 'lucide-react';
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
  springScale,
} from "@/lib/motion";
import { skills } from "@/lib/data";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

interface MutationOperator {
  name: string;
  score: number;
  killed: number;
  total: number;
  color: string;
  bgColor: string;
}

interface CodeExample {
  title: string;
  language: string;
  code: string;
  description: string;
}

interface TagItem {
  name: string;
  category: string;
  level: number;
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
  glowColor: string;
}

interface TimelineEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  current: boolean;
  highlights: string[];
  tech: string[];
  color: string;
}

interface CertCard {
  id: string;
  title: string;
  org: string;
  period: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const MUTATION_OPERATORS: MutationOperator[] = [
  { name: "Arithmetic Replacement", score: 94.2, killed: 218, total: 231, color: "#10b981", bgColor: "rgba(16,185,129,0.15)" },
  { name: "Relational Replacement", score: 91.7, killed: 198, total: 216, color: "#06b6d4", bgColor: "rgba(6,182,212,0.15)" },
  { name: "Logical Connector",       score: 88.4, killed: 167, total: 189, color: "#a78bfa", bgColor: "rgba(167,139,250,0.15)" },
  { name: "Statement Deletion",      score: 96.1, killed: 148, total: 154, color: "#f59e0b", bgColor: "rgba(245,158,11,0.15)" },
  { name: "Constant Replacement",    score: 79.6, killed: 116, total: 146, color: "#ef4444", bgColor: "rgba(239,68,68,0.15)" },
];

const CODE_EXAMPLES: CodeExample[] = [
  {
    title: "Idempotency Invariant",
    language: "python",
    code: `from hypothesis import given, strategies as st
import requests

client = requests.Session()
client.base_url = "https://veridat-demo.daticsai.com"

@given(st.dictionaries(
    st.text(min_size=1, max_size=20),
    st.integers(min_value=0, max_value=1000)
))
def test_api_idempotency(payload):
    """POST twice → identical result both times."""
    r1 = client.post("/api/process", json=payload)
    r2 = client.post("/api/process", json=payload)
    assert r1.status_code == r2.status_code
    assert r1.json() == r2.json()`,
    description:
      "Verifies that repeated identical requests produce identical outcomes. Critical for payment and data-mutation endpoints in the Veridat marketplace.",
  },
  {
    title: "Commutativity Property",
    language: "python",
    code: `from hypothesis import given, strategies as st
import random

@given(st.lists(
    st.integers(min_value=-1000, max_value=1000),
    min_size=1,
    max_size=100
))
def test_sort_commutativity(items):
    """Sorting is order-independent."""
    shuffled = items.copy()
    random.shuffle(shuffled)
    assert sorted(items) == sorted(shuffled)

@given(st.lists(st.floats(allow_nan=False)))
def test_sum_commutativity(nums):
    """Sum is commutative over any permutation."""
    shuffled = nums.copy()
    random.shuffle(shuffled)
    assert abs(sum(nums) - sum(shuffled)) < 1e-9`,
    description:
      "Ensures algorithmic correctness regardless of input ordering. Catches subtle ordering bugs that example-based tests miss in search and filter logic.",
  },
  {
    title: "Round-Trip Serialization",
    language: "typescript",
    code: `import fc from "fast-check";
import { describe, test, expect } from "@playwright/test";

describe("JSON round-trip invariant", () => {
  test("preserves data integrity across serialization", () => {
    fc.assert(
      fc.property(
        fc.record({
          id:     fc.uuid(),
          amount: fc.float({ min: 0, max: 1_000_000 }),
          tags:   fc.array(fc.string({ maxLength: 50 })),
          meta:   fc.record({ verified: fc.boolean() }),
        }),
        (obj) => {
          const serialized = JSON.stringify(obj);
          const restored   = JSON.parse(serialized);
          expect(restored).toEqual(obj);
        }
      ),
      { numRuns: 1000 }
    );
  });
});`,
    description:
      "Validates that serialization and deserialization are perfect inverses across arbitrary data shapes — essential for Veridat's dataset upload and export pipelines.",
  },
];

const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: "daticsai-full",
    role: "Software Quality Assurance Engineer",
    company: "DaticsAI",
    period: "Oct 2025 — Present",
    location: "Lahore, Pakistan",
    current: true,
    highlights: [
      "Validated API request/response behavior, data integrity, and error handling",
      "Conducted desktop testing across macOS, Linux, and Windows",
      "Executed manual web and mobile testing (functional, UI, usability)",
      "Implemented E2E test automation using Playwright for critical flows, regression coverage, and UI validation",
      "Tested Veridat Data Marketplace: large file uploads, cloud imports (Google Drive, OneDrive), malware scanning, encryption/decryption",
      "Validated Stripe payment, KYC flows, seller/buyer onboarding, and admin validations",
      "Verified OTP verification, session handling, and role-based access control (RBAC)",
      "Tested real-time buyer/seller chat, message ordering, and transactional email/notification workflows",
      "Tracked and verified issues using ClickUp",
    ],
    tech: ["Playwright", "Postman", "JMeter", "ClickUp", "Git"],
    color: "#10b981",
  },
  {
    id: "daticsai-intern",
    role: "SQA Engineer Intern",
    company: "DaticsAI",
    period: "2024 — Oct 2025",
    location: "Lahore, Pakistan",
    current: false,
    highlights: [
      "Conducted manual web and mobile testing",
      "Performed Postman API testing and test case authoring",
      "Executed bug reporting and defect lifecycle management",
    ],
    tech: ["Postman", "Manual Testing", "Bug Reporting"],
    color: "#06b6d4",
  },
  {
    id: "techhero",
    role: "Front-End Developer Intern",
    company: "Tech Hero",
    period: "June 2024 — June 2025",
    location: "Pakistan",
    current: false,
    highlights: [
      "Built responsive web applications using HTML, CSS, JavaScript, and jQuery",
      "Collaborated on UI/UX implementation for client projects",
      "Gained cross-functional perspective on software quality from the development side",
    ],
    tech: ["HTML", "CSS", "JavaScript", "jQuery"],
    color: "#f59e0b",
  },
];

const CERT_CARDS: CertCard[] = [
  {
    id: "bs-se",
    title: "BS Software Engineering",
    org: "COMSATS University Islamabad",
    period: "Feb 2021 — Mar 2025",
    icon: <BookOpen className="w-5 h-5" />,
    color: "#10b981",
    description: "Bachelor of Science in Software Engineering with focus on software quality, testing methodologies, and system design.",
  },
  {
    id: "jvp",
    title: "Junior Vice President",
    org: "Skill Development Society, CUI",
    period: "Oct 2023",
    icon: <Star className="w-5 h-5" />,
    color: "#f59e0b",
    description: "Organized E-commerce & Financial Literacy Session for 200+ students. Led workshops on digital entrepreneurship.",
  },
  {
    id: "sports",
    title: "Joint Secretary",
    org: "CUI Sports Society",
    period: "2022 — 2024",
    icon: <Award className="w-5 h-5" />,
    color: "#06b6d4",
    description: "Organized and managed university-wide sports events, coordinating logistics for inter-departmental competitions.",
  },
  {
    id: "english-works",
    title: "English Works Program",
    org: "U.S. Embassy, Pakistan",
    period: "6-Month Course",
    icon: <Shield className="w-5 h-5" />,
    color: "#a78bfa",
    description: "Completed a rigorous 6-month English language and professional communication program sponsored by the U.S. Embassy.",
  },
];

// ─── Category color map ───────────────────────────────────────────────────────

const CATEGORY_COLORS: Record<string, { text: string; glow: string; bg: string }> = {
  Automation:           { text: "#10b981", glow: "rgba(16,185,129,0.6)",  bg: "rgba(16,185,129,0.12)" },
  Performance:          { text: "#f59e0b", glow: "rgba(245,158,11,0.6)",  bg: "rgba(245,158,11,0.12)" },
  "API Testing":        { text: "#06b6d4", glow: "rgba(6,182,212,0.6)",   bg: "rgba(6,182,212,0.12)" },
  Language:             { text: "#a78bfa", glow: "rgba(167,139,250,0.6)", bg: "rgba(167,139,250,0.12)" },
  DevOps:               { text: "#38bdf8", glow: "rgba(56,189,248,0.6)",  bg: "rgba(56,189,248,0.12)" },
  "CI/CD":              { text: "#38bdf8", glow: "rgba(56,189,248,0.6)",  bg: "rgba(56,189,248,0.12)" },
  Advanced:             { text: "#ef4444", glow: "rgba(239,68,68,0.6)",   bg: "rgba(239,68,68,0.12)" },
  Management:           { text: "#fb923c", glow: "rgba(251,146,60,0.6)",  bg: "rgba(251,146,60,0.12)" },
  Reporting:            { text: "#34d399", glow: "rgba(52,211,153,0.6)",  bg: "rgba(52,211,153,0.12)" },
  Database:             { text: "#818cf8", glow: "rgba(129,140,248,0.6)", bg: "rgba(129,140,248,0.12)" },
  Methodology:          { text: "#f472b6", glow: "rgba(244,114,182,0.6)", bg: "rgba(244,114,182,0.12)" },
};

function getCategoryStyle(cat: string) {
  return CATEGORY_COLORS[cat] ?? { text: "#10b981", glow: "rgba(16,185,129,0.6)", bg: "rgba(16,185,129,0.12)" };
}

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedCounter({ target, suffix = "", decimals = 0 }: { target: number; suffix?: string; decimals?: number }) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  useEffect(() => {
    if (!inView) return;
    const duration = 1800;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(parseFloat((eased * target).toFixed(decimals)));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, target, decimals]);

  return (
    <span ref={ref}>
      {decimals > 0 ? value.toFixed(decimals) : Math.round(value)}
      {suffix}
    </span>
  );
}

// ─── Tag Cloud ────────────────────────────────────────────────────────────────

function TagCloud() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const autoRotRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Precompute spherical positions
  const tags: TagItem[] = skills.map((skill, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / skills.length);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 1;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);
    const style = getCategoryStyle(skill.category);
    const size = 0.7 + (skill.level / 100) * 0.8;
    return {
      name: skill.name,
      category: skill.category,
      level: skill.level,
      x,
      y,
      z,
      size,
      color: style.text,
      glowColor: style.glow,
    };
  });

  // Auto-rotate
  useEffect(() => {
    const tick = () => {
      if (!hovered) {
        autoRotRef.current += 0.003;
        setRotation((r) => ({ x: r.x * 0.98, y: autoRotRef.current }));
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [hovered]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    setRotation({ x: -dy * 0.4, y: autoRotRef.current + dx * 0.4 });
  }, []);

  // Project 3D → 2D with rotation
  const project = (tx: number, ty: number, tz: number) => {
    const cosY = Math.cos(rotation.y);
    const sinY = Math.sin(rotation.y);
    const cosX = Math.cos(rotation.x);
    const sinX = Math.sin(rotation.x);
    // Rotate Y
    const x1 = tx * cosY - tz * sinY;
    const z1 = tx * sinY + tz * cosY;
    // Rotate X
    const y2 = ty * cosX - z1 * sinX;
    const z2 = ty * sinX + z1 * cosX;
    const perspective = 2.5;
    const scale = perspective / (perspective + z2 + 1);
    return { px: x1 * scale, py: y2 * scale, scale, z: z2 };
  };

  const projected = tags
    .map((tag) => {
      const { px, py, scale, z } = project(tag.x, tag.y, tag.z);
      return { ...tag, px, py, scale, z };
    })
    .sort((a, b) => a.z - b.z);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[520px] cursor-grab active:cursor-grabbing select-none"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 rounded-2xl" style={{ background: "radial-gradient(ellipse at center, rgba(16,185,129,0.04) 0%, transparent 70%)" }} />

      {projected.map((tag) => {
        const opacity = Math.max(0.25, (tag.z + 1.5) / 3);
        const fontSize = tag.size * tag.scale * 14 + 8;
        const style = getCategoryStyle(tag.category);
        return (
          <motion.div
            key={tag.name}
            className="absolute font-mono font-semibold rounded-full px-3 py-1 cursor-pointer transition-all duration-150"
            style={{
              left: `calc(50% + ${tag.px * 200}px)`,
              top: `calc(50% + ${tag.py * 200}px)`,
              transform: `translate(-50%, -50%) scale(${tag.scale})`,
              fontSize: `${Math.max(10, Math.min(20, fontSize))}px`,
              opacity,
              color: tag.color,
              background: style.bg,
              border: `1px solid ${tag.color}40`,
              zIndex: Math.round((tag.z + 2) * 10),
              textShadow: `0 0 12px ${tag.glowColor}`,
              boxShadow: `0 0 8px ${tag.glowColor}30`,
              whiteSpace: "nowrap",
            }}
            whileHover={{
              scale: tag.scale * 1.3,
              boxShadow: `0 0 20px ${tag.glowColor}80`,
              zIndex: 999,
            }}
            title={`${tag.name} — ${tag.category} (${tag.level}%)`}
          >
            {tag.name}
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Syntax Highlight helpers ─────────────────────────────────────────────────

function CodeBlock({ code, language }: { code: string; language: string }) {
  const lines = code.split("\n");
  return (
    <pre className="overflow-x-auto text-xs leading-relaxed font-mono p-4 rounded-xl bg-black/60 border border-zinc-800/60">
      <code>
        {lines.map((line, i) => (
          <div key={i} className="flex">
            <span className="select-none w-8 text-right mr-4 text-zinc-600 shrink-0">{i + 1}</span>
            <span dangerouslySetInnerHTML={{ __html: highlightLine(line, language) }} />
          </div>
        ))}
      </code>
    </pre>
  );
}

function highlightLine(line: string, lang: string): string {
  // Simple keyword-based coloring
  const keywords = lang === "typescript"
    ? ["import", "from", "const", "let", "var", "function", "return", "test", "describe", "expect", "assert", "interface", "type", "export", "default", "async", "await", "new", "true", "false"]
    : ["from", "import", "def", "return", "assert", "class", "if", "else", "for", "in", "not", "and", "or", "True", "False", "None", "with", "as", "raise", "try", "except"];

  let escaped = line
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Strings
  escaped = escaped.replace(/("[^"]*"|'[^']*'|`[^`]*`)/g, '<span style="color:#a78bfa">$1</span>');
  // Comments
  escaped = escaped.replace(/(#.*$|\/\/.*$)/g, '<span style="color:#6b7280">$1</span>');
  // Numbers
  escaped = escaped.replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#f59e0b">$1</span>');
  // Decorators
  escaped = escaped.replace(/(@\w+)/g, '<span style="color:#06b6d4">$1</span>');
  // Keywords
  keywords.forEach((kw) => {
    const re = new RegExp(`\\b(${kw})\\b`, "g");
    escaped = escaped.replace(re, '<span style="color:#10b981">$1</span>');
  });

  return escaped;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MethodologyPage() {
  const [activeOperator, setActiveOperator] = useState<number | null>(null);
  const [activeCode, setActiveCode] = useState(0);

  return (
    <div className="min-h-screen pt-20 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-24">

        {/* ── SECTION 1: PAGE HEADER ─────────────────────────────────────── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="text-center space-y-6 pt-8"
        >
          <motion.div variants={fadeInUp} className="flex items-center justify-center gap-3">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-emerald-500/60" />
            <span className="text-xs font-mono text-emerald-400 tracking-[0.3em] uppercase">
              Deep-Tech Testing
            </span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-emerald-500/60" />
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight"
          >
            <span className="text-white">Testing </span>
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Methodology
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="max-w-2xl mx-auto text-zinc-400 text-lg leading-relaxed font-mono"
          >
            Rao Muhammad Ali&apos;s testing philosophy: mathematical rigor meets pragmatic engineering.
            Property-based invariants, mutation score analysis, and chaos-driven resilience — all
            grounded in real-world SQA practice at DaticsAI.
          </motion.p>

          {/* Quick stats */}
          <motion.div
            variants={staggerContainer}
            className="flex flex-wrap justify-center gap-6 pt-4"
          >
            {[
              { label: "Mutation Score", value: "88.3%", color: "#10b981" },
              { label: "Total Mutants", value: "959",   color: "#06b6d4" },
              { label: "Mutants Killed", value: "847",  color: "#f59e0b" },
              { label: "Survived",       value: "112",  color: "#ef4444" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                variants={scaleIn}
                className="flex flex-col items-center gap-1 px-6 py-3 rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm"
              >
                <span className="text-2xl font-bold font-mono" style={{ color: stat.color }}>
                  {stat.value}
                </span>
                <span className="text-xs text-zinc-500 font-mono tracking-wider">{stat.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* ── SECTION 2: MUTATION TESTING LEDGER ────────────────────────── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Mutation Testing — Mathematical Foundation</h2>
              <p className="text-sm text-zinc-500 font-mono">Stryker-based mutation analysis across the Veridat test suite</p>
            </div>
          </motion.div>

          {/* Formula block */}
          <motion.div
            variants={scaleIn}
            className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-zinc-900/80 to-black/60 backdrop-blur-sm p-8 sm:p-12"
          >
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-5" style={{
              backgroundImage: "radial-gradient(circle at 30% 50%, #10b981 0%, transparent 60%), radial-gradient(circle at 70% 50%, #06b6d4 0%, transparent 60%)"
            }} />

            <div className="relative text-center space-y-6">
              <p className="text-xs font-mono text-zinc-500 tracking-widest uppercase">Mutation Score Formula</p>

              {/* The formula */}
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <div className="flex flex-col items-center">
                  <span className="text-5xl sm:text-7xl font-bold font-mono text-emerald-400">MS</span>
                  <span className="text-xs text-zinc-500 font-mono mt-1">Mutation Score</span>
                </div>
                <span className="text-4xl sm:text-6xl font-mono text-zinc-400">=</span>
                <div className="flex flex-col items-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-4xl sm:text-6xl font-bold font-mono text-cyan-400">K</span>
                    <div className="w-full h-0.5 bg-zinc-400" />
                    <span className="text-4xl sm:text-6xl font-bold font-mono text-amber-400">D</span>
                  </div>
                </div>
                <span className="text-4xl sm:text-6xl font-mono text-zinc-400">×</span>
                <div className="flex flex-col items-center">
                  <span className="text-5xl sm:text-7xl font-bold font-mono text-white">100</span>
                  <span className="text-xs text-zinc-500 font-mono mt-1">percentage</span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap justify-center gap-6 pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold font-mono text-emerald-400">MS</span>
                  <span className="text-sm text-zinc-400">= Mutation Score</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold font-mono text-cyan-400">K</span>
                  <span className="text-sm text-zinc-400">= Mutants Killed</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold font-mono text-amber-400">D</span>
                  <span className="text-sm text-zinc-400">= Total Mutants Generated</span>
                </div>
              </div>

              <p className="max-w-2xl mx-auto text-zinc-400 text-sm leading-relaxed">
                Mutation testing introduces small syntactic changes (mutants) into the source code.
                A test suite &quot;kills&quot; a mutant when at least one test fails against it. A high mutation
                score indicates the test suite is sensitive to real code defects — not just achieving
                line coverage.
              </p>
            </div>
          </motion.div>

          {/* Live dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Score gauges */}
            <motion.div
              variants={slideInLeft}
              className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-6 space-y-6"
            >
              <h3 className="text-sm font-mono text-zinc-400 tracking-widest uppercase">Live Mutation Dashboard</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Total Mutants", value: 959,  suffix: "",  color: "#06b6d4", decimals: 0 },
                  { label: "Killed",        value: 847,  suffix: "",  color: "#10b981", decimals: 0 },
                  { label: "Survived",      value: 112,  suffix: "",  color: "#ef4444", decimals: 0 },
                  { label: "Score",         value: 88.3, suffix: "%", color: "#f59e0b", decimals: 1 },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-zinc-800/60 bg-black/40 p-4 text-center"
                  >
                    <div className="text-3xl font-bold font-mono" style={{ color: item.color }}>
                      <AnimatedCounter target={item.value} suffix={item.suffix} decimals={item.decimals} />
                    </div>
                    <div className="text-xs text-zinc-500 font-mono mt-1">{item.label}</div>
                  </div>
                ))}
              </div>

              {/* Donut-style bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono text-zinc-500">
                  <span>Killed</span>
                  <span>Survived</span>
                </div>
                <div className="h-3 rounded-full bg-zinc-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "88.3%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                  />
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-emerald-400">847 killed</span>
                  <span className="text-red-400">112 survived</span>
                </div>
              </div>
            </motion.div>

            {/* Operator breakdown table */}
            <motion.div
              variants={slideInRight}
              className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-6 space-y-4"
            >
              <h3 className="text-sm font-mono text-zinc-400 tracking-widest uppercase">Operator Breakdown</h3>
              <div className="space-y-3">
                {MUTATION_OPERATORS.map((op, i) => (
                  <motion.div
                    key={op.name}
                    className="space-y-1 cursor-pointer group"
                    onClick={() => setActiveOperator(activeOperator === i ? null : i)}
                    whileHover={{ x: 4 }}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-mono text-zinc-300 group-hover:text-white transition-colors">
                        {op.name}
                      </span>
                      <span className="text-xs font-mono font-bold" style={{ color: op.color }}>
                        {op.score}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${op.score}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, delay: i * 0.1, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ background: op.color }}
                      />
                    </div>
                    <AnimatePresence>
                      {activeOperator === i && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-xs font-mono text-zinc-500 pt-1"
                        >
                          {op.killed} killed / {op.total} total mutants
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* ── SECTION 3: PROPERTY-BASED TESTING ─────────────────────────── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <Code2 className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Property-Based Testing</h2>
              <p className="text-sm text-zinc-500 font-mono">Invariant-driven test generation with Hypothesis & fast-check</p>
            </div>
          </motion.div>

          {/* Tab selector */}
          <motion.div variants={fadeInUp} className="flex gap-2 flex-wrap">
            {CODE_EXAMPLES.map((ex, i) => (
              <button
                key={ex.title}
                onClick={() => setActiveCode(i)}
                className={cn(
                  "px-4 py-2 rounded-lg text-xs font-mono tracking-wide transition-all duration-200 border",
                  activeCode === i
                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                    : "bg-zinc-900/40 border-zinc-800/60 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700"
                )}
              >
                {ex.title}
              </button>
            ))}
          </motion.div>

          {/* Code cards */}
          <div className="grid grid-cols-1 gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCode}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.3 }}
                className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm overflow-hidden"
              >
                {/* Card header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/60">
                  <div className="flex items-center gap-3">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-mono text-white font-semibold">
                      {CODE_EXAMPLES[activeCode].title}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-xs font-mono px-2 py-0.5 rounded-full border",
                      CODE_EXAMPLES[activeCode].language === "typescript"
                        ? "text-cyan-400 border-cyan-500/30 bg-cyan-500/10"
                        : "text-amber-400 border-amber-500/30 bg-amber-500/10"
                    )}
                  >
                    {CODE_EXAMPLES[activeCode].language}
                  </span>
                </div>

                {/* Code */}
                <div className="p-4">
                  <CodeBlock
                    code={CODE_EXAMPLES[activeCode].code}
                    language={CODE_EXAMPLES[activeCode].language}
                  />
                </div>

                {/* Description */}
                <div className="px-6 py-4 border-t border-zinc-800/60 bg-black/20">
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {CODE_EXAMPLES[activeCode].description}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* All 3 cards mini-grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CODE_EXAMPLES.map((ex, i) => (
              <motion.div
                key={ex.title}
                variants={scaleIn}
                onClick={() => setActiveCode(i)}
                className={cn(
                  "rounded-xl border p-4 cursor-pointer transition-all duration-200 space-y-2",
                  activeCode === i
                    ? "border-emerald-500/40 bg-emerald-500/5"
                    : "border-zinc-800/60 bg-zinc-900/40 hover:border-zinc-700"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-300 font-semibold">{ex.title}</span>
                  <span
                    className={cn(
                      "text-[10px] font-mono px-1.5 py-0.5 rounded border",
                      ex.language === "typescript"
                        ? "text-cyan-400 border-cyan-500/30 bg-cyan-500/10"
                        : "text-amber-400 border-amber-500/30 bg-amber-500/10"
                    )}
                  >
                    {ex.language}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">{ex.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* ── SECTION 4: INTERACTIVE TAG CLOUD ──────────────────────────── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-8"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center">
              <Layers className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Skills Tag Cloud</h2>
              <p className="text-sm text-zinc-500 font-mono">Move cursor to rotate · Size = proficiency level</p>
            </div>
          </motion.div>

          {/* Legend */}
          <motion.div variants={fadeInUp} className="flex flex-wrap gap-3">
            {Object.entries(CATEGORY_COLORS).slice(0, 8).map(([cat, style]) => (
              <div key={cat} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: style.text }} />
                <span className="text-xs font-mono text-zinc-500">{cat}</span>
              </div>
            ))}
          </motion.div>

          <motion.div
            variants={scaleIn}
            className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-4 overflow-hidden"
          >
            <TagCloud />
          </motion.div>
        </motion.section>

        {/* ── SECTION 5: TESTING TIMELINE ───────────────────────────────── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Experience Timeline</h2>
              <p className="text-sm text-zinc-500 font-mono">Professional journey in quality engineering</p>
            </div>
          </motion.div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-500/60 via-cyan-500/40 to-transparent" />

            <div className="space-y-8">
              {TIMELINE_ENTRIES.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  variants={slideInLeft}
                  className="relative pl-16"
                >
                  {/* Dot */}
                  <div
                    className="absolute left-4 top-5 w-4 h-4 rounded-full border-2 -translate-x-1/2"
                    style={{
                      background: entry.current ? entry.color : "#09090b",
                      borderColor: entry.color,
                      boxShadow: entry.current ? `0 0 12px ${entry.color}80` : "none",
                    }}
                  />

                  <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-6 space-y-4">
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-white">{entry.role}</h3>
                          {entry.current && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              CURRENT
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm font-mono font-semibold" style={{ color: entry.color }}>
                            {entry.company}
                          </span>
                          <span className="text-zinc-600">·</span>
                          <span className="text-xs font-mono text-zinc-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {entry.location}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-zinc-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {entry.period}
                      </span>
                    </div>

                    {/* Highlights */}
                    <ul className="space-y-2">
                      {entry.highlights.map((h, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-zinc-400">
                          <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: entry.color }} />
                          {h}
                        </li>
                      ))}
                    </ul>

                    {/* Tech tags */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      {entry.tech.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-zinc-700/60 text-zinc-400 bg-zinc-800/40"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* ── SECTION 6: CERTIFICATIONS & AWARDS ────────────────────────── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center">
              <Award className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Certifications &amp; Awards</h2>
              <p className="text-sm text-zinc-500 font-mono">Education, leadership, and recognition</p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CERT_CARDS.map((card, i) => (
              <motion.div
                key={card.id}
                variants={scaleIn}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-5 space-y-4 group cursor-default"
                style={{
                  borderColor: `${card.color}20`,
                }}
              >
                {/* Icon */}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${card.color}15`, border: `1px solid ${card.color}30` }}
                >
                  <span style={{ color: card.color }}>{card.icon}</span>
                </div>

                {/* Content */}
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white leading-snug">{card.title}</h3>
                  <p className="text-xs font-mono font-semibold" style={{ color: card.color }}>
                    {card.org}
                  </p>
                  <p className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {card.period}
                  </p>
                </div>

                <p className="text-xs text-zinc-500 leading-relaxed">{card.description}</p>

                {/* Bottom glow line */}
                <div
                  className="h-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `linear-gradient(to right, transparent, ${card.color}, transparent)` }}
                />
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* ── FOOTER CTA ─────────────────────────────────────────────────── */}
        <motion.section
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center py-12 border-t border-zinc-800/60"
        >
          <p className="text-zinc-500 font-mono text-sm mb-4">
            Explore the full quality engineering command center
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { label: "Mission Control", href: "/", color: "#10b981" },
              { label: "Automation Suite", href: "/automation", color: "#06b6d4" },
              { label: "Pipeline Gate", href: "/pipeline", color: "#f59e0b" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-5 py-2 rounded-xl text-sm font-mono border transition-all duration-200 hover:scale-105"
                style={{
                  color: link.color,
                  borderColor: `${link.color}40`,
                  background: `${link.color}10`,
                }}
              >
                {link.label} →
              </a>
            ))}
          </div>
        </motion.section>

      </div>
    </div>
  );
}
