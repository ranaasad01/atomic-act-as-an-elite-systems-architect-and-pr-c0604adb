"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
} from "@/lib/motion";
import {
  CANDIDATE_NAME,
  CANDIDATE_ROLE,
  CANDIDATE_COMPANY,
} from "@/lib/data";
import { Shield, Zap, GitBranch, Activity, Terminal, CheckCircle, AlertCircle, Info, Star, ArrowRight, Circle, Square, Sparkles, Eye, FileText, Settings, Search, Clock, AlertTriangle } from 'lucide-react';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const mutationCategories = [
  {
    id: "arithmetic",
    label: "Arithmetic Operators",
    icon: "±",
    color: "emerald",
    score: 94.2,
    total: 312,
    killed: 294,
    survived: 18,
    description:
      "Replaces arithmetic operators (+, -, *, /) with alternatives to verify numeric logic coverage.",
    operators: [
      { from: "+", to: "-", killed: 48, survived: 2 },
      { from: "*", to: "/", killed: 41, survived: 3 },
      { from: "-", to: "+", killed: 52, survived: 1 },
      { from: "/", to: "*", killed: 38, survived: 4 },
      { from: "%", to: "+", killed: 29, survived: 1 },
      { from: "**", to: "*", killed: 22, survived: 2 },
    ],
  },
  {
    id: "relational",
    label: "Relational Operators",
    icon: "<>",
    color: "cyan",
    score: 91.7,
    total: 288,
    killed: 264,
    survived: 24,
    description:
      "Mutates comparison operators (<, >, <=, >=, ==, !=) to expose boundary condition gaps.",
    operators: [
      { from: "<", to: "<=", killed: 44, survived: 4 },
      { from: ">", to: ">=", killed: 41, survived: 3 },
      { from: "==", to: "!=", killed: 58, survived: 2 },
      { from: "!=", to: "==", killed: 49, survived: 6 },
      { from: "<=", to: "<", killed: 38, survived: 5 },
      { from: ">=", to: ">", killed: 34, survived: 4 },
    ],
  },
  {
    id: "logical",
    label: "Logical Operators",
    icon: "&&",
    color: "violet",
    score: 88.4,
    total: 196,
    killed: 173,
    survived: 23,
    description:
      "Swaps logical connectives (&&, ||, !) to detect missing branch coverage in conditional logic.",
    operators: [
      { from: "&&", to: "||", killed: 62, survived: 8 },
      { from: "||", to: "&&", killed: 58, survived: 7 },
      { from: "!", to: "", killed: 53, survived: 8 },
    ],
  },
  {
    id: "statement",
    label: "Statement Deletion",
    icon: "∅",
    color: "amber",
    score: 96.1,
    total: 154,
    killed: 148,
    survived: 6,
    description:
      "Removes individual statements to verify each line of code is exercised by at least one test.",
    operators: [
      { from: "return x", to: "return null", killed: 48, survived: 2 },
      { from: "throw e", to: "// noop", killed: 39, survived: 1 },
      { from: "break", to: "continue", killed: 31, survived: 2 },
      { from: "continue", to: "break", killed: 30, survived: 1 },
    ],
  },
  {
    id: "boundary",
    label: "Boundary Value",
    icon: "⊕",
    color: "rose",
    score: 89.3,
    total: 224,
    killed: 200,
    survived: 24,
    description:
      "Shifts boundary constants by ±1 to catch off-by-one errors in range checks and loop conditions.",
    operators: [
      { from: "n", to: "n+1", killed: 52, survived: 6 },
      { from: "n", to: "n-1", killed: 49, survived: 7 },
      { from: "0", to: "1", killed: 44, survived: 5 },
      { from: "length", to: "length-1", killed: 55, survived: 6 },
    ],
  },
];

const tagCloudItems = [
  { label: "Playwright", weight: 10, category: "automation", x: 50, y: 20 },
  { label: "Selenium", weight: 9, category: "automation", x: 20, y: 35 },
  { label: "Cypress", weight: 8, category: "automation", x: 75, y: 40 },
  { label: "JMeter", weight: 9, category: "performance", x: 35, y: 60 },
  { label: "K6", weight: 7, category: "performance", x: 60, y: 70 },
  { label: "Postman", weight: 9, category: "api", x: 15, y: 70 },
  { label: "REST Assured", weight: 8, category: "api", x: 80, y: 20 },
  { label: "Python", weight: 9, category: "language", x: 45, y: 80 },
  { label: "TypeScript", weight: 8, category: "language", x: 25, y: 15 },
  { label: "Java", weight: 7, category: "language", x: 70, y: 55 },
  { label: "Docker", weight: 8, category: "devops", x: 10, y: 50 },
  { label: "GitHub Actions", weight: 8, category: "devops", x: 55, y: 45 },
  { label: "Jenkins", weight: 7, category: "devops", x: 85, y: 65 },
  { label: "Mutation Testing", weight: 8, category: "advanced", x: 30, y: 85 },
  { label: "Chaos Engineering", weight: 7, category: "advanced", x: 65, y: 85 },
  { label: "BDD/Gherkin", weight: 8, category: "methodology", x: 40, y: 10 },
  { label: "TDD", weight: 8, category: "methodology", x: 90, y: 35 },
  { label: "Allure", weight: 7, category: "reporting", x: 5, y: 25 },
  { label: "TestRail", weight: 8, category: "reporting", x: 20, y: 55 },
  { label: "JIRA", weight: 9, category: "management", x: 75, y: 10 },
  { label: "SQL", weight: 8, category: "database", x: 50, y: 55 },
  { label: "MongoDB", weight: 7, category: "database", x: 10, y: 85 },
  { label: "Property-Based", weight: 6, category: "advanced", x: 85, y: 80 },
];

const categoryColors: Record<string, string> = {
  automation: "emerald",
  performance: "amber",
  api: "cyan",
  language: "violet",
  devops: "blue",
  advanced: "rose",
  methodology: "teal",
  reporting: "orange",
  management: "indigo",
  database: "purple",
};

const methodologyPillars = [
  {
    id: "shift-left",
    icon: ArrowRight,
    title: "Shift-Left Quality",
    subtitle: "Prevention over detection",
    description:
      "Integrating quality gates at every stage of the SDLC, from requirements review through deployment. Static analysis, contract testing, and schema validation run before a single line of feature code is merged.",
    metrics: [
      { label: "Defect Escape Rate", value: "0.3%", trend: "down" },
      { label: "Cost of Fix Reduction", value: "8.4x", trend: "up" },
      { label: "Feedback Loop", value: "< 4 min", trend: "up" },
    ],
    practices: [
      "Requirements-based test design",
      "Static code analysis (SonarQube)",
      "Contract testing (Pact)",
      "Schema validation on every PR",
    ],
  },
  {
    id: "risk-based",
    icon: Shield,
    title: "Risk-Based Testing",
    subtitle: "Prioritize by impact probability",
    description:
      "Applying a formal risk matrix to every test cycle. High-impact, high-probability paths receive exhaustive coverage; low-risk paths are sampled. This maximizes defect detection per engineering hour.",
    metrics: [
      { label: "Critical Path Coverage", value: "100%", trend: "up" },
      { label: "Test Efficiency Index", value: "94.7%", trend: "up" },
      { label: "Regression Cycle Time", value: "45 min", trend: "down" },
    ],
    practices: [
      "FMEA-driven test prioritization",
      "Business impact scoring",
      "Exploratory charters for high-risk areas",
      "Smoke suite for every deployment",
    ],
  },
  {
    id: "data-driven",
    icon: Activity,
    title: "Data-Driven Validation",
    subtitle: "Evidence-based quality decisions",
    description:
      "Every quality decision is backed by telemetry. Flakiness regression indices, mutation scores, P99 latency histograms, and coverage deltas feed a live dashboard that drives sprint retrospectives.",
    metrics: [
      { label: "Mutation Score", value: "91.9%", trend: "up" },
      { label: "Flakiness Index", value: "0.8%", trend: "down" },
      { label: "Coverage Delta", value: "+2.1%", trend: "up" },
    ],
    practices: [
      "Allure + custom telemetry dashboards",
      "Flakiness quarantine automation",
      "Weekly mutation score reviews",
      "SLA breach alerting",
    ],
  },
  {
    id: "chaos",
    icon: Zap,
    title: "Chaos Engineering",
    subtitle: "Build confidence through controlled failure",
    description:
      "Proactively injecting faults into staging environments to verify system resilience. Network partitions, pod kills, latency spikes, and disk saturation are scheduled weekly to harden the production stack.",
    metrics: [
      { label: "Production Incidents", value: "-62%", trend: "down" },
      { label: "MTTR Improvement", value: "3.2x", trend: "up" },
      { label: "Blast Radius Mapped", value: "100%", trend: "up" },
    ],
    practices: [
      "Steady-state hypothesis definition",
      "Blast radius scoping",
      "Automated rollback verification",
      "Game day exercises",
    ],
  },
];

const mutationHistory = [
  { sprint: "S-41", score: 84.2, killed: 1102, total: 1308 },
  { sprint: "S-42", score: 86.7, killed: 1134, total: 1308 },
  { sprint: "S-43", score: 87.9, killed: 1150, total: 1308 },
  { sprint: "S-44", score: 89.1, killed: 1165, total: 1308 },
  { sprint: "S-45", score: 90.4, killed: 1182, total: 1308 },
  { sprint: "S-46", score: 91.9, killed: 1202, total: 1308 },
];

const testingLevels = [
  {
    level: "L1",
    name: "Unit",
    coverage: 98,
    count: 1847,
    runtime: "12s",
    color: "emerald",
    description: "Pure function and class-level isolation tests",
  },
  {
    level: "L2",
    name: "Integration",
    coverage: 94,
    count: 412,
    runtime: "3m 20s",
    color: "cyan",
    description: "Service boundary and database interaction tests",
  },
  {
    level: "L3",
    name: "Contract",
    coverage: 100,
    count: 88,
    runtime: "45s",
    color: "violet",
    description: "Consumer-driven contract tests via Pact",
  },
  {
    level: "L4",
    name: "E2E",
    coverage: 87,
    count: 423,
    runtime: "44m",
    color: "amber",
    description: "Full user journey automation via Playwright",
  },
  {
    level: "L5",
    name: "Performance",
    coverage: 100,
    count: 34,
    runtime: "2h",
    color: "rose",
    description: "Load, stress, and soak tests via JMeter + K6",
  },
];

// ─── Color helpers ─────────────────────────────────────────────────────────────

const colorMap: Record<string, { text: string; bg: string; border: string; glow: string; bar: string }> = {
  emerald: {
    text: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    glow: "shadow-[0_0_20px_rgba(16,185,129,0.15)]",
    bar: "bg-emerald-500",
  },
  cyan: {
    text: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/30",
    glow: "shadow-[0_0_20px_rgba(6,182,212,0.15)]",
    bar: "bg-cyan-500",
  },
  violet: {
    text: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/30",
    glow: "shadow-[0_0_20px_rgba(139,92,246,0.15)]",
    bar: "bg-violet-500",
  },
  amber: {
    text: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    glow: "shadow-[0_0_20px_rgba(245,158,11,0.15)]",
    bar: "bg-amber-500",
  },
  rose: {
    text: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/30",
    glow: "shadow-[0_0_20px_rgba(244,63,94,0.15)]",
    bar: "bg-rose-500",
  },
  blue: {
    text: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    glow: "shadow-[0_0_20px_rgba(59,130,246,0.15)]",
    bar: "bg-blue-500",
  },
  teal: {
    text: "text-teal-400",
    bg: "bg-teal-500/10",
    border: "border-teal-500/30",
    glow: "shadow-[0_0_20px_rgba(20,184,166,0.15)]",
    bar: "bg-teal-500",
  },
  orange: {
    text: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    glow: "shadow-[0_0_20px_rgba(249,115,22,0.15)]",
    bar: "bg-orange-500",
  },
  indigo: {
    text: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/30",
    glow: "shadow-[0_0_20px_rgba(99,102,241,0.15)]",
    bar: "bg-indigo-500",
  },
  purple: {
    text: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    glow: "shadow-[0_0_20px_rgba(168,85,247,0.15)]",
    bar: "bg-purple-500",
  },
};

function getColor(name: string) {
  return colorMap[name] ?? colorMap["emerald"];
}

// ─── InteractiveTagCloud ───────────────────────────────────────────────────────

function InteractiveTagCloud() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const categories = Array.from(new Set(tagCloudItems.map((t) => t.category)));

  const getTagSize = (weight: number) => {
    if (weight >= 10) return "text-2xl font-bold";
    if (weight >= 9) return "text-xl font-bold";
    if (weight >= 8) return "text-lg font-semibold";
    if (weight >= 7) return "text-base font-semibold";
    return "text-sm font-medium";
  };

  const isActive = (tag: (typeof tagCloudItems)[0]) => {
    if (!activeCategory) return true;
    return tag.category === activeCategory;
  };

  if (!mounted) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="text-zinc-500 font-mono text-sm">Initializing tag cloud...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory(null)}
          className={`px-3 py-1 rounded-full text-xs font-mono border transition-all duration-200 ${
            activeCategory === null
              ? "bg-emerald-500/20 border-emerald-500/60 text-emerald-400"
              : "bg-zinc-900 border-zinc-700 text-zinc-500 hover:border-zinc-500"
          }`}
        >
          ALL
        </button>
        {categories.map((cat) => {
          const col = getColor(categoryColors[cat] ?? "emerald");
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
              className={`px-3 py-1 rounded-full text-xs font-mono border transition-all duration-200 ${
                activeCategory === cat
                  ? `${col.bg} ${col.border} ${col.text}`
                  : "bg-zinc-900 border-zinc-700 text-zinc-500 hover:border-zinc-500"
              }`}
            >
              {cat.toUpperCase()}
            </button>
          );
        })}
      </div>

      {/* Tag cloud canvas */}
      <div className="relative h-80 bg-zinc-950/60 rounded-2xl border border-zinc-800/60 overflow-hidden">
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(rgba(16,185,129,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.5) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Glow center */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 rounded-full bg-emerald-500/5 blur-3xl" />
        </div>

        {tagCloudItems.map((tag) => {
          const col = getColor(categoryColors[tag.category] ?? "emerald");
          const active = isActive(tag);
          const hovered = hoveredTag === tag.label;
          return (
            <motion.button
              key={tag.label}
              style={{ left: `${tag.x}%`, top: `${tag.y}%`, position: "absolute", transform: "translate(-50%, -50%)" }}
              animate={{
                opacity: active ? 1 : 0.15,
                scale: hovered ? 1.2 : 1,
              }}
              transition={{ duration: 0.3 }}
              onMouseEnter={() => setHoveredTag(tag.label)}
              onMouseLeave={() => setHoveredTag(null)}
              className={`${getTagSize(tag.weight)} font-mono whitespace-nowrap transition-colors duration-200 ${
                active ? col.text : "text-zinc-600"
              } ${hovered ? "drop-shadow-[0_0_8px_currentColor]" : ""}`}
            >
              {tag.label}
            </motion.button>
          );
        })}
      </div>

      {/* Hovered tag detail */}
      <AnimatePresence>
        {hoveredTag && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-3 px-4 py-2 bg-zinc-900/80 border border-zinc-700/60 rounded-xl"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-sm text-emerald-400">{hoveredTag}</span>
            <span className="font-mono text-xs text-zinc-500">
              {tagCloudItems.find((t) => t.label === hoveredTag)?.category ?? ""}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── MutationScoreBar ──────────────────────────────────────────────────────────

function MutationScoreBar({ score, color }: { score: number; color: string }) {
  const [animated, setAnimated] = useState(false);
  const col = getColor(color);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative h-2 bg-zinc-800 rounded-full overflow-hidden">
      <motion.div
        className={`absolute inset-y-0 left-0 ${col.bar} rounded-full`}
        initial={{ width: 0 }}
        animate={{ width: animated ? `${score}%` : 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
    </div>
  );
}

// ─── MutationHistoryChart ──────────────────────────────────────────────────────

function MutationHistoryChart() {
  const maxScore = 100;
  const minScore = 80;
  const range = maxScore - minScore;
  const width = 480;
  const height = 120;
  const padX = 40;
  const padY = 16;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const points = mutationHistory.map((d, i) => ({
    x: padX + (i / (mutationHistory.length - 1)) * chartW,
    y: padY + chartH - ((d.score - minScore) / range) * chartH,
    ...d,
  }));

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const areaD = `${pathD} L ${points[points.length - 1]?.x ?? 0} ${padY + chartH} L ${points[0]?.x ?? 0} ${padY + chartH} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ minWidth: 280 }}
      >
        <defs>
          <linearGradient id="mutGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {[80, 85, 90, 95, 100].map((v) => {
          const y = padY + chartH - ((v - minScore) / range) * chartH;
          return (
            <g key={v}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="1"
              />
              <text
                x={padX - 6}
                y={y + 4}
                fill="rgba(255,255,255,0.25)"
                fontSize="9"
                textAnchor="end"
                fontFamily="monospace"
              >
                {v}%
              </text>
            </g>
          );
        })}
        {/* Area fill */}
        <path d={areaD} fill="url(#mutGrad)" />
        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Points */}
        {points.map((p) => (
          <g key={p.sprint}>
            <circle cx={p.x} cy={p.y} r="4" fill="#10b981" />
            <circle cx={p.x} cy={p.y} r="8" fill="#10b981" fillOpacity="0.15" />
            <text
              x={p.x}
              y={padY + chartH + 14}
              fill="rgba(255,255,255,0.35)"
              fontSize="9"
              textAnchor="middle"
              fontFamily="monospace"
            >
              {p.sprint}
            </text>
            <text
              x={p.x}
              y={p.y - 10}
              fill="#10b981"
              fontSize="9"
              textAnchor="middle"
              fontFamily="monospace"
            >
              {p.score}%
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// ─── TestingPyramid ────────────────────────────────────────────────────────────

function TestingPyramid() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      {[...testingLevels].reverse().map((level, idx) => {
        const col = getColor(level.color);
        const widthPct = 40 + idx * 12;
        const isHov = hovered === level.level;
        return (
          <motion.div
            key={level.level}
            className="flex items-center gap-4"
            whileHover={{ x: 4 }}
            transition={{ duration: 0.2 }}
            onMouseEnter={() => setHovered(level.level)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="w-8 text-right">
              <span className={`text-xs font-mono font-bold ${col.text}`}>
                {level.level}
              </span>
            </div>
            <div className="flex-1 relative">
              <div
                className="relative h-10 rounded-lg border transition-all duration-300 flex items-center px-3 gap-3 cursor-pointer"
                style={{ width: `${widthPct}%` }}
                onClick={() => {}}
              >
                <div
                  className={`absolute inset-0 rounded-lg ${col.bg} ${isHov ? col.glow : ""} border ${col.border} transition-all duration-300`}
                />
                <span className={`relative text-xs font-mono font-bold ${col.text}`}>
                  {level.name}
                </span>
                <span className="relative text-xs font-mono text-zinc-400">
                  {level.count.toLocaleString()} tests
                </span>
                <span className={`relative text-xs font-mono ${col.text} ml-auto`}>
                  {level.coverage}%
                </span>
              </div>
            </div>
            <AnimatePresence>
              {isHov && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2 }}
                  className="hidden lg:block text-xs font-mono text-zinc-400 max-w-xs"
                >
                  {level.description} — {level.runtime}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MethodologyPage() {
  const [activeMutation, setActiveMutation] = useState<string>("arithmetic");
  const [liveScore, setLiveScore] = useState(91.9);
  const [liveKilled, setLiveKilled] = useState(1202);
  const [liveTotal] = useState(1308);
  const [activeTab, setActiveTab] = useState<"overview" | "operators">("overview");

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveScore((s) => {
        const next = s + (Math.random() - 0.48) * 0.15;
        return Math.max(88, Math.min(99, next));
      });
      setLiveKilled((k) => {
        const next = k + (Math.random() > 0.6 ? 1 : 0);
        return Math.min(liveTotal, next);
      });
    }, 3200);
    return () => clearInterval(interval);
  }, [liveTotal]);

  const activeCat = mutationCategories.find((c) => c.id === activeMutation) ?? mutationCategories[0];

  const overallScore = ((liveKilled / liveTotal) * 100).toFixed(1);

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,1) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Hero */}
      <section className="relative pt-28 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/5 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <motion.div variants={fadeIn} className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                  Deep-Tech Methodology
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-700 rounded-full">
                <span className="text-xs font-mono text-zinc-400">
                  Mutation Score: {overallScore}%
                </span>
              </div>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance"
            >
              <span className="text-zinc-100">Testing</span>{" "}
              <span className="text-emerald-400">Methodology</span>
              <br />
              <span className="text-zinc-400 text-3xl sm:text-4xl font-normal">
                Deep-Tech Quality Engineering
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-zinc-400 text-lg leading-relaxed max-w-2xl font-mono"
            >
              A rigorous, data-driven approach to quality engineering built by{" "}
              <span className="text-emerald-400">{CANDIDATE_NAME}</span> at{" "}
              <span className="text-zinc-300">{CANDIDATE_COMPANY}</span>. From mutation
              testing to chaos engineering, every technique is grounded in measurable
              outcomes.
            </motion.p>

            {/* Live stat strip */}
            <motion.div
              variants={fadeInUp}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3"
            >
              {[
                { label: "Mutation Score", value: `${overallScore}%`, color: "emerald", icon: Shield },
                { label: "Mutants Killed", value: liveKilled.toLocaleString("en-US"), color: "cyan", icon: Zap },
                { label: "Total Mutants", value: liveTotal.toLocaleString("en-US"), color: "violet", icon: GitBranch },
                { label: "Survived", value: (liveTotal - liveKilled).toLocaleString("en-US"), color: "rose", icon: AlertTriangle },
              ].map((stat) => {
                const col = getColor(stat.color);
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className={`p-4 rounded-xl border ${col.border} ${col.bg} ${col.glow}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`w-3.5 h-3.5 ${col.text}`} />
                      <span className="text-xs font-mono text-zinc-500">{stat.label}</span>
                    </div>
                    <div className={`text-2xl font-bold font-mono ${col.text}`}>
                      {stat.value}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Methodology Pillars */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-3">
              <Star className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Core Pillars
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
              Four Pillars of Quality Engineering
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {methodologyPillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isLeft = idx % 2 === 0;
              return (
                <motion.div
                  key={pillar.id}
                  variants={isLeft ? slideInLeft : slideInRight}
                  className="group p-6 rounded-2xl border border-zinc-800/60 bg-zinc-900/40 hover:border-emerald-500/30 hover:bg-zinc-900/70 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.12)]"
                >
                  <div className="flex items-start gap-4 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/20 transition-colors duration-300">
                      <Icon className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-100 tracking-tight">
                        {pillar.title}
                      </h3>
                      <p className="text-xs font-mono text-emerald-400 mt-0.5">
                        {pillar.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                    {pillar.description}
                  </p>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    {pillar.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/60"
                      >
                        <div className="text-lg font-bold font-mono text-emerald-400">
                          {m.value}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 mt-0.5 leading-tight">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Practices */}
                  <div className="space-y-2">
                    {pillar.practices.map((p) => (
                      <div key={p} className="flex items-center gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span className="text-xs font-mono text-zinc-400">{p}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Mutation Score Documentation */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-zinc-950/40">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-3">
              <GitBranch className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Mutation Analysis
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
              Mutation Score Documentation
            </h2>
            <p className="text-zinc-400 text-sm font-mono mt-2 max-w-2xl">
              Live mutation testing results across all operator categories. Scores update
              continuously as new test runs complete.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Category list */}
            <motion.div
              variants={slideInLeft}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="space-y-3"
            >
              {mutationCategories.map((cat) => {
                const col = getColor(cat.color);
                const isActive = activeMutation === cat.id;
                return (
                  <motion.button
                    key={cat.id}
                    onClick={() => setActiveMutation(cat.id)}
                    whileHover={{ x: 4 }}
                    transition={{ duration: 0.2 }}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-300 ${
                      isActive
                        ? `${col.bg} ${col.border} ${col.glow}`
                        : "bg-zinc-900/40 border-zinc-800/60 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-sm font-mono font-bold ${
                            isActive ? col.text : "text-zinc-500"
                          }`}
                        >
                          {cat.icon}
                        </span>
                        <span
                          className={`text-sm font-mono font-semibold ${
                            isActive ? "text-zinc-100" : "text-zinc-400"
                          }`}
                        >
                          {cat.label}
                        </span>
                      </div>
                      <span
                        className={`text-sm font-mono font-bold ${
                          isActive ? col.text : "text-zinc-500"
                        }`}
                      >
                        {cat.score}%
                      </span>
                    </div>
                    <MutationScoreBar score={cat.score} color={cat.color} />
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-[10px] font-mono text-zinc-500">
                        {cat.killed} killed
                      </span>
                      <span className="text-[10px] font-mono text-zinc-600">
                        {cat.survived} survived
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Detail panel */}
            <motion.div
              variants={slideInRight}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="xl:col-span-2 space-y-6"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMutation}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Header */}
                  <div className="p-6 rounded-2xl border border-zinc-800/60 bg-zinc-900/40">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-zinc-100 tracking-tight">
                          {activeCat?.label}
                        </h3>
                        <p className="text-sm text-zinc-400 font-mono mt-1 leading-relaxed">
                          {activeCat?.description}
                        </p>
                      </div>
                      <div
                        className={`text-3xl font-bold font-mono ${
                          getColor(activeCat?.color ?? "emerald").text
                        }`}
                      >
                        {activeCat?.score}%
                      </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-2 mb-4">
                      {(["overview", "operators"] as const).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`px-4 py-1.5 rounded-lg text-xs font-mono border transition-all duration-200 ${
                            activeTab === tab
                              ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                              : "bg-zinc-900 border-zinc-700 text-zinc-500 hover:border-zinc-600"
                          }`}
                        >
                          {tab.toUpperCase()}
                        </button>
                      ))}
                    </div>

                    <AnimatePresence mode="wait">
                      {activeTab === "overview" ? (
                        <motion.div
                          key="overview"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="grid grid-cols-3 gap-4"
                        >
                          {[
                            { label: "Total Mutants", value: activeCat?.total ?? 0, color: "zinc" },
                            { label: "Killed", value: activeCat?.killed ?? 0, color: "emerald" },
                            { label: "Survived", value: activeCat?.survived ?? 0, color: "rose" },
                          ].map((s) => (
                            <div
                              key={s.label}
                              className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/60 text-center"
                            >
                              <div
                                className={`text-2xl font-bold font-mono ${
                                  s.color === "emerald"
                                    ? "text-emerald-400"
                                    : s.color === "rose"
                                    ? "text-rose-400"
                                    : "text-zinc-300"
                                }`}
                              >
                                {s.value.toLocaleString("en-US")}
                              </div>
                              <div className="text-xs font-mono text-zinc-500 mt-1">
                                {s.label}
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      ) : (
                        <motion.div
                          key="operators"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-2"
                        >
                          {(activeCat?.operators ?? []).map((op) => {
                            const total = op.killed + op.survived;
                            const pct = total > 0 ? (op.killed / total) * 100 : 0;
                            return (
                              <div
                                key={`${op.from}-${op.to}`}
                                className="flex items-center gap-4 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/60"
                              >
                                <div className="flex items-center gap-2 w-28 flex-shrink-0">
                                  <code className="text-xs font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                                    {op.from}
                                  </code>
                                  <ArrowRight className="w-3 h-3 text-zinc-600" />
                                  <code className="text-xs font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                                    {op.to}
                                  </code>
                                </div>
                                <div className="flex-1">
                                  <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                                <div className="text-xs font-mono text-emerald-400 w-12 text-right">
                                  {pct.toFixed(0)}%
                                </div>
                                <div className="text-xs font-mono text-zinc-500 w-20 text-right">
                                  {op.killed}/{total}
                                </div>
                              </div>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* History chart */}
                  <div className="p-6 rounded-2xl border border-zinc-800/60 bg-zinc-900/40">
                    <div className="flex items-center gap-3 mb-4">
                      <Activity className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm font-mono text-zinc-300 font-semibold">
                        Mutation Score Trend (Last 6 Sprints)
                      </span>
                    </div>
                    <MutationHistoryChart />
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testing Pyramid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-3">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Test Architecture
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
              Testing Pyramid
            </h2>
            <p className="text-zinc-400 text-sm font-mono mt-2 max-w-2xl">
              A balanced, layered test architecture optimized for speed, confidence, and
              maintainability. Hover each level for details.
            </p>
          </motion.div>

          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="p-8 rounded-2xl border border-zinc-800/60 bg-zinc-900/40"
          >
            <TestingPyramid />

            {/* Legend */}
            <div className="mt-8 pt-6 border-t border-zinc-800/60 grid grid-cols-2 sm:grid-cols-5 gap-4">
              {testingLevels.map((level) => {
                const col = getColor(level.color);
                return (
                  <div key={level.level} className="text-center">
                    <div className={`text-lg font-bold font-mono ${col.text}`}>
                      {level.coverage}%
                    </div>
                    <div className="text-xs font-mono text-zinc-500">{level.name} cov.</div>
                    <div className="text-xs font-mono text-zinc-600">{level.runtime}</div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive Tag Cloud */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-zinc-950/40">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Skill Topology
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
              Interactive Tag Cloud
            </h2>
            <p className="text-zinc-400 text-sm font-mono mt-2 max-w-2xl">
              Filter by category to explore the full technology stack. Tag size reflects
              proficiency depth.
            </p>
          </motion.div>

          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="p-8 rounded-2xl border border-zinc-800/60 bg-zinc-900/40"
          >
            <InteractiveTagCloud />
          </motion.div>
        </div>
      </section>

      {/* Quality Principles */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-3">
              <Eye className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Engineering Principles
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
              Quality Engineering Manifesto
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {[
              {
                num: "01",
                title: "Tests are first-class citizens",
                body: "Test code receives the same design rigor, code review, and refactoring discipline as production code. Flaky tests are treated as production bugs.",
                icon: FileText,
              },
              {
                num: "02",
                title: "Measure what matters",
                body: "Coverage percentage alone is meaningless. Mutation score, flakiness index, and defect escape rate are the true signals of test suite health.",
                icon: Activity,
              },
              {
                num: "03",
                title: "Fail fast, fail loud",
                body: "Every quality gate must produce a clear, actionable signal within minutes. Silent failures and ambiguous results erode team confidence.",
                icon: AlertCircle,
              },
              {
                num: "04",
                title: "Automate the boring, explore the complex",
                body: "Regression and smoke suites are fully automated. Exploratory testing charters target the high-risk, high-ambiguity areas that automation cannot reason about.",
                icon: Search,
              },
              {
                num: "05",
                title: "Resilience is a feature",
                body: "Production systems must be verified under adversarial conditions. Chaos experiments are scheduled, not reactive, and every blast radius is pre-mapped.",
                icon: Shield,
              },
              {
                num: "06",
                title: "Quality is a team sport",
                body: "QA engineers embed in squads, pair with developers on test design, and run joint game days. Quality is not a gate at the end of the pipeline.",
                icon: Star,
              },
            ].map((principle) => {
              const Icon = principle.icon;
              return (
                <motion.div
                  key={principle.num}
                  variants={fadeInUp}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="group p-6 rounded-2xl border border-zinc-800/60 bg-zinc-900/40 hover:border-emerald-500/30 hover:bg-zinc-900/70 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.12)]"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <span className="text-xs font-mono text-zinc-600 font-bold mt-1">
                      {principle.num}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/20 transition-colors duration-300">
                      <Icon className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-zinc-100 tracking-tight mb-2">
                    {principle.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{principle.body}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="relative p-10 rounded-3xl border border-emerald-500/20 bg-zinc-900/60 text-center overflow-hidden shadow-[0_0_60px_rgba(16,185,129,0.08)]"
          >
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-40 bg-emerald-500/8 rounded-full blur-3xl" />
            </div>
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full mb-6">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                  Available for Collaboration
                </span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-zinc-100 mb-4">
                Let&apos;s Build Quality Systems Together
              </h2>
              <p className="text-zinc-400 font-mono text-sm leading-relaxed mb-8 max-w-xl mx-auto">
                {CANDIDATE_NAME} brings deep expertise in mutation testing, chaos
                engineering, and high-throughput automation to every engagement. Reach out
                to discuss your quality engineering challenges.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <motion.a
                  href="mailto:raoali@example.com"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono font-bold text-sm rounded-xl transition-colors duration-200 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                >
                  <Info className="w-4 h-4" />
                  Get in Touch
                </motion.a>
                <motion.a
                  href="/automation"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono font-bold text-sm rounded-xl border border-zinc-700 hover:border-zinc-600 transition-all duration-200"
                >
                  <Zap className="w-4 h-4" />
                  View Automation Suite
                </motion.a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}