"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Activity, Mail, Phone, MapPin, ExternalLink, CheckCircle, XCircle, Clock, Zap, Shield, GitBranch, Terminal, TrendingUp, TrendingDown, ChevronRight, Code2, Globe, BarChart3, Cpu, Radio } from 'lucide-react';
import { fadeInUp, fadeIn, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import {
  CANDIDATE_NAME,
  CANDIDATE_ROLE,
  CANDIDATE_COMPANY,
  CANDIDATE_EMAIL,
  CANDIDATE_LINKEDIN,
  CANDIDATE_GITHUB,
} from "@/lib/data";

// ─── Types ───────────────────────────────────────────────────────────────────

interface SparkPoint {
  value: number;
}

interface TestRun {
  id: string;
  suite: string;
  status: "passed" | "failed" | "running";
  duration: string;
  cases: number;
  timestamp: string;
}

interface SkillBadge {
  name: string;
  category: string;
  level: number;
  color: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const EXPERTISE_PILLARS = [
  {
    icon: Terminal,
    label: "Test Automation",
    value: "400+",
    sub: "Playwright scenarios",
    color: "emerald",
    description:
      "End-to-end automation frameworks built with Playwright covering UI, API, and integration layers with parallel execution.",
  },
  {
    icon: Zap,
    label: "Performance Engineering",
    value: "10K",
    sub: "concurrent users sustained",
    color: "amber",
    description:
      "JMeter load plans stress-tested to 10,000 concurrent users with P99 latency targets enforced at the CI gate.",
  },
  {
    icon: Shield,
    label: "Chaos Engineering",
    value: "62%",
    sub: "production incidents reduced",
    color: "violet",
    description:
      "Fault injection protocols and chaos experiments that surface hidden failure modes before they reach production.",
  },
  {
    icon: GitBranch,
    label: "CI/CD Quality Gates",
    value: "45 min",
    sub: "regression cycle (was 8 hrs)",
    color: "cyan",
    description:
      "GitHub Actions pipelines with Allure reporting, parallel sharding, and automated quality gates blocking broken builds.",
  },
];

const TECH_STACK: SkillBadge[] = [
  { name: "Playwright", category: "Automation", level: 95, color: "emerald" },
  { name: "Postman", category: "API", level: 92, color: "amber" },
  { name: "JMeter", category: "Performance", level: 88, color: "cyan" },
  { name: "Selenium", category: "Automation", level: 90, color: "emerald" },
  { name: "Python", category: "Language", level: 88, color: "violet" },
  { name: "TypeScript", category: "Language", level: 82, color: "cyan" },
  { name: "Docker", category: "DevOps", level: 80, color: "amber" },
  { name: "GitHub Actions", category: "CI/CD", level: 85, color: "emerald" },
  { name: "MySQL", category: "Database", level: 85, color: "cyan" },
  { name: "MongoDB", category: "Database", level: 75, color: "amber" },
  { name: "Git", category: "DevOps", level: 90, color: "emerald" },
  { name: "ClickUp / Jira", category: "Management", level: 90, color: "violet" },
];

const RECENT_RUNS: TestRun[] = [
  { id: "RUN-4821", suite: "Veridat E2E Checkout Flow", status: "passed", duration: "2m 14s", cases: 48, timestamp: "2 min ago" },
  { id: "RUN-4820", suite: "API Contract Suite — Veridat", status: "passed", duration: "0m 58s", cases: 120, timestamp: "8 min ago" },
  { id: "RUN-4819", suite: "Auth & RBAC Regression", status: "failed", duration: "1m 33s", cases: 34, timestamp: "15 min ago" },
  { id: "RUN-4818", suite: "JMeter Performance Baseline", status: "passed", duration: "5m 02s", cases: 12, timestamp: "31 min ago" },
  { id: "RUN-4817", suite: "Mutation Coverage Scan", status: "running", duration: "3m 41s", cases: 200, timestamp: "live" },
  { id: "RUN-4816", suite: "Smoke Suite — Admin Panel", status: "passed", duration: "0m 22s", cases: 18, timestamp: "1 hr ago" },
];

// ─── Utility ─────────────────────────────────────────────────────────────────

function generatePoisson(lambda: number): number {
  let L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

function buildSparklinePath(points: SparkPoint[], width: number, height: number): string {
  if (points.length < 2) return "";
  const min = Math.min(...points.map((p) => p.value));
  const max = Math.max(...points.map((p) => p.value));
  const range = max - min || 1;
  const step = width / (points.length - 1);
  return points
    .map((p, i) => {
      const x = i * step;
      const y = height - ((p.value - min) / range) * (height - 4) - 2;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

// ─── CSS Quantum Orb ─────────────────────────────────────────────────────────

function QuantumOrbCSS() {
  return (
    <div className="relative w-72 h-72 flex items-center justify-center">
      {/* Outer glow */}
      <div className="absolute inset-0 rounded-full bg-emerald-500/5 blur-2xl" />

      {/* Ring 1 — slowest */}
      <div
        className="absolute w-64 h-64 rounded-full border border-emerald-500/20"
        style={{ animation: "spin 18s linear infinite" }}
      >
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
      </div>

      {/* Ring 2 — medium, tilted */}
      <div
        className="absolute w-52 h-52 rounded-full border border-cyan-500/25"
        style={{ animation: "spin 12s linear infinite reverse", transform: "rotateX(60deg)" }}
      >
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#06b6d4]" />
      </div>

      {/* Ring 3 — fast, tilted other axis */}
      <div
        className="absolute w-40 h-40 rounded-full border border-emerald-400/30"
        style={{ animation: "spin 7s linear infinite", transform: "rotateY(60deg)" }}
      >
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_6px_#34d399]" />
      </div>

      {/* Ring 4 — diagonal */}
      <div
        className="absolute w-56 h-56 rounded-full border border-cyan-400/15"
        style={{ animation: "spin 22s linear infinite", transform: "rotate3d(1,1,0,55deg)" }}
      />

      {/* Ring 5 — inner fast */}
      <div
        className="absolute w-28 h-28 rounded-full border border-emerald-500/40"
        style={{ animation: "spin 4s linear infinite reverse" }}
      >
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-500" />
      </div>

      {/* Core orb */}
      <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.3)]">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400/60 to-cyan-400/40 blur-sm" />
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-500/10 to-transparent" />
      </div>

      {/* Floating particles */}
      {[0, 60, 120, 180, 240, 300].map((deg, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-emerald-400/60"
          style={{
            top: `${50 + 42 * Math.sin((deg * Math.PI) / 180)}%`,
            left: `${50 + 42 * Math.cos((deg * Math.PI) / 180)}%`,
            animation: `pulse ${1.5 + i * 0.3}s ease-in-out infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

// ─── Sparkline SVG ────────────────────────────────────────────────────────────

function SparklineSVG({
  points,
  color,
  width = 200,
  height = 48,
  filled = false,
}: {
  points: SparkPoint[];
  color: string;
  width?: number;
  height?: number;
  filled?: boolean;
}) {
  const path = buildSparklinePath(points, width, height);
  if (!path) return null;

  const fillPath = path + ` L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      {filled && (
        <path d={fillPath} fill={color} fillOpacity={0.08} />
      )}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Last point dot */}
      {points.length > 0 && (() => {
        const last = points[points.length - 1];
        const min = Math.min(...points.map((p) => p.value));
        const max = Math.max(...points.map((p) => p.value));
        const range = max - min || 1;
        const x = (points.length - 1) * (width / (points.length - 1));
        const y = height - ((last.value - min) / range) * (height - 4) - 2;
        return (
          <circle cx={x} cy={y} r={2.5} fill={color} />
        );
      })()}
    </svg>
  );
}

// ─── Bar Sparkline ────────────────────────────────────────────────────────────

function BarSparkline({
  points,
  color,
  width = 200,
  height = 48,
}: {
  points: SparkPoint[];
  color: string;
  width?: number;
  height?: number;
}) {
  if (points.length === 0) return null;
  const max = Math.max(...points.map((p) => p.value)) || 1;
  const barW = width / points.length - 1;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {points.map((p, i) => {
        const barH = (p.value / max) * (height - 4);
        return (
          <rect
            key={i}
            x={i * (barW + 1)}
            y={height - barH - 2}
            width={barW}
            height={barH}
            fill={color}
            fillOpacity={0.7}
            rx={1}
          />
        );
      })}
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MissionControlPage() {
  // ── Live metrics state ──
  const [coverage] = useState(98.7);
  const [passRate, setPassRate] = useState(98.7);
  const [p99Display, setP99Display] = useState(142);
  const [flakinessIndex] = useState(0.4);
  const [activeRuns, setActiveRuns] = useState(3);
  const [defectsCaught, setDefectsCaught] = useState(847);

  // ── Telemetry data arrays ──
  const [throughputPoints, setThroughputPoints] = useState<SparkPoint[]>(() =>
    Array.from({ length: 20 }, () => ({ value: 200 + Math.random() * 600 }))
  );
  const [p99Points, setP99Points] = useState<SparkPoint[]>(() =>
    Array.from({ length: 20 }, () => ({ value: 80 + Math.random() * 120 }))
  );
  const [flakinessPoints, setFlakinessPoints] = useState<SparkPoint[]>(() =>
    Array.from({ length: 20 }, () => ({ value: Math.random() * 0.8 }))
  );

  // ── Throughput current ──
  const [throughputCurrent, setThroughputCurrent] = useState(487);
  const [p99Current, setP99Current] = useState(142);
  const [flakinessCurrent, setFlakinessCurrent] = useState(0.024 * 0.4 * 0.4);

  useEffect(() => {
    const interval = setInterval(() => {
      // Throughput — Poisson simulation
      const lambda = 480;
      const newRps = lambda + generatePoisson(40) * 5 - 100 + Math.random() * 200;
      setThroughputCurrent(Math.round(newRps));
      setThroughputPoints((prev) => {
        const next = [...prev.slice(-19), { value: newRps }];
        return next;
      });

      // P99 Latency
      const newP99 = 100 + Math.random() * 120;
      setP99Current(Math.round(newP99));
      setP99Display(Math.round(newP99));
      setP99Points((prev) => [...prev.slice(-19), { value: newP99 }]);

      // Flakiness — variance model σ² × 0.024
      const sigma2 = Math.random() * 0.8;
      const fi = sigma2 * 0.024;
      setFlakinessCurrent(fi);
      setFlakinessPoints((prev) => [...prev.slice(-19), { value: fi }]);

      // Other metrics
      setPassRate((r) => Math.max(96, Math.min(99.9, r + (Math.random() - 0.5) * 0.3)));
      setActiveRuns((r) => Math.max(1, Math.min(8, r + (Math.random() > 0.8 ? (Math.random() > 0.5 ? 1 : -1) : 0))));
      setDefectsCaught((d) => d + (Math.random() > 0.85 ? 1 : 0));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const pillarColorMap: Record<string, { border: string; text: string; bg: string; glow: string }> = {
    emerald: { border: "border-emerald-500/30", text: "text-emerald-400", bg: "bg-emerald-500/10", glow: "shadow-[0_0_20px_rgba(16,185,129,0.15)]" },
    amber: { border: "border-amber-500/30", text: "text-amber-400", bg: "bg-amber-500/10", glow: "shadow-[0_0_20px_rgba(245,158,11,0.15)]" },
    violet: { border: "border-violet-500/30", text: "text-violet-400", bg: "bg-violet-500/10", glow: "shadow-[0_0_20px_rgba(139,92,246,0.15)]" },
    cyan: { border: "border-cyan-500/30", text: "text-cyan-400", bg: "bg-cyan-500/10", glow: "shadow-[0_0_20px_rgba(6,182,212,0.15)]" },
  };

  const skillColorMap: Record<string, { bar: string; badge: string }> = {
    emerald: { bar: "bg-emerald-500", badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    amber: { bar: "bg-amber-500", badge: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    cyan: { bar: "bg-cyan-500", badge: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" },
    violet: { bar: "bg-violet-500", badge: "bg-violet-500/10 text-violet-400 border-violet-500/20" },
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* ── SECTION 1: HERO ─────────────────────────────────────────────────── */}
      <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-80 h-80 bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left — Profile */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="space-y-6"
            >
              {/* System Online Badge */}
              <motion.div variants={fadeInUp} className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">System Online</span>
                </div>
                <span className="text-xs font-mono text-zinc-500">QE Command Center v2.4.1</span>
              </motion.div>

              {/* Name */}
              <motion.div variants={fadeInUp}>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                  <span className="bg-gradient-to-r from-emerald-400 via-emerald-300 to-cyan-400 bg-clip-text text-transparent">
                    {CANDIDATE_NAME}
                  </span>
                </h1>
                <p className="mt-2 text-xl sm:text-2xl font-mono text-zinc-300 tracking-wide">
                  {CANDIDATE_ROLE}
                </p>
              </motion.div>

              {/* Company Badge */}
              <motion.div variants={fadeInUp}>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-700/60 bg-zinc-900/60">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="font-mono text-sm text-zinc-300">{CANDIDATE_COMPANY}</span>
                  <span className="text-zinc-600">•</span>
                  <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                  <span className="font-mono text-sm text-zinc-400">Lahore, Pakistan</span>
                </div>
              </motion.div>

              {/* Summary */}
              <motion.p
                variants={fadeInUp}
                className="text-zinc-400 leading-relaxed max-w-xl text-sm sm:text-base"
              >
                SQA Engineer skilled in modern testing techniques across the entire Software Development
                Lifecycle (SDLC). Experienced in functional, regression, usability, compatibility,
                exploratory, and performance testing using{" "}
                <span className="text-emerald-400 font-mono">Postman</span>,{" "}
                <span className="text-cyan-400 font-mono">JMeter</span>, and{" "}
                <span className="text-emerald-400 font-mono">Playwright</span>. Currently validating
                the{" "}
                <span className="text-amber-400 font-mono">Veridat Data Marketplace</span> at DaticsAI
                — end-to-end across Web, Desktop, and Admin Panel modules.
              </motion.p>

              {/* Contact Links */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-3">
                <a
                  href="tel:+923007228384"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-700/60 bg-zinc-900/40 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all duration-200 text-sm font-mono text-zinc-400 hover:text-emerald-400"
                >
                  <Phone className="w-3.5 h-3.5" />
                  +92 300-7228384
                </a>
                <a
                  href={`mailto:raomali005@gmail.com`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-700/60 bg-zinc-900/40 hover:border-cyan-500/40 hover:bg-cyan-500/5 transition-all duration-200 text-sm font-mono text-zinc-400 hover:text-cyan-400"
                >
                  <Mail className="w-3.5 h-3.5" />
                  raomali005@gmail.com
                </a>
                <a
                  href={CANDIDATE_LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-700/60 bg-zinc-900/40 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all duration-200 text-sm font-mono text-zinc-400 hover:text-emerald-400"
                >
                  <Globe className="w-3.5 h-3.5" />
                  LinkedIn
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={CANDIDATE_GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-700/60 bg-zinc-900/40 hover:border-cyan-500/40 hover:bg-cyan-500/5 transition-all duration-200 text-sm font-mono text-zinc-400 hover:text-cyan-400"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  GitHub
                  <ExternalLink className="w-3 h-3" />
                </a>
              </motion.div>

              {/* CTA Buttons */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/automation"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-sm transition-all duration-200 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]"
                >
                  <Terminal className="w-4 h-4" />
                  View Automation Suite
                  <ChevronRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pipeline"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-zinc-700 bg-zinc-900/60 hover:border-emerald-500/40 text-zinc-300 hover:text-emerald-400 font-semibold text-sm transition-all duration-200"
                >
                  <GitBranch className="w-4 h-4" />
                  Pipeline Gate
                </Link>
              </motion.div>
            </motion.div>

            {/* Right — CSS Quantum Orb */}
            <motion.div
              variants={slideInRight}
              initial="hidden"
              animate="visible"
              className="flex items-center justify-center"
            >
              <div className="relative">
                <QuantumOrbCSS />
                {/* Stats around orb */}
                <div className="absolute -top-4 -right-4 px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-zinc-900/90 backdrop-blur-sm">
                  <div className="text-xs font-mono text-zinc-500">Pass Rate</div>
                  <div className="text-sm font-mono text-emerald-400 font-bold">{passRate.toFixed(1)}%</div>
                </div>
                <div className="absolute -bottom-4 -left-4 px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-zinc-900/90 backdrop-blur-sm">
                  <div className="text-xs font-mono text-zinc-500">P99 Latency</div>
                  <div className="text-sm font-mono text-cyan-400 font-bold">{p99Display}ms</div>
                </div>
                <div className="absolute top-1/2 -right-16 -translate-y-1/2 px-3 py-1.5 rounded-lg border border-amber-500/30 bg-zinc-900/90 backdrop-blur-sm">
                  <div className="text-xs font-mono text-zinc-500">Active</div>
                  <div className="text-sm font-mono text-amber-400 font-bold">{activeRuns} runs</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: LIVE METRICS TICKER ──────────────────────────────────── */}
      <section className="relative border-y border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-transparent to-[#09090b] pointer-events-none z-10" />
        <div className="flex items-center">
          <div className="flex-shrink-0 px-4 py-3 border-r border-zinc-800/60 bg-zinc-900/60">
            <div className="flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase whitespace-nowrap">Live Telemetry</span>
            </div>
          </div>
          <div className="overflow-hidden flex-1">
            <div
              className="flex gap-8 py-3 px-6"
              style={{ animation: "ticker 30s linear infinite" }}
            >
              {[
                { label: "Test Coverage", value: `${coverage}%`, color: "text-emerald-400" },
                { label: "Pass Rate", value: `${passRate.toFixed(1)}%`, color: "text-emerald-400" },
                { label: "Avg P99 Latency", value: `${p99Display}ms`, color: "text-cyan-400" },
                { label: "Flakiness Index", value: `${flakinessIndex}%`, color: "text-amber-400" },
                { label: "Active Test Runs", value: `${activeRuns}`, color: "text-cyan-400" },
                { label: "Defects Caught", value: `${defectsCaught}`, color: "text-emerald-400" },
                { label: "Test Coverage", value: `${coverage}%`, color: "text-emerald-400" },
                { label: "Pass Rate", value: `${passRate.toFixed(1)}%`, color: "text-emerald-400" },
                { label: "Avg P99 Latency", value: `${p99Display}ms`, color: "text-cyan-400" },
                { label: "Flakiness Index", value: `${flakinessIndex}%`, color: "text-amber-400" },
                { label: "Active Test Runs", value: `${activeRuns}`, color: "text-cyan-400" },
                { label: "Defects Caught", value: `${defectsCaught}`, color: "text-emerald-400" },
              ].map((m, i) => (
                <div key={i} className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs font-mono text-zinc-500 whitespace-nowrap">{m.label}</span>
                  <span className={`text-sm font-mono font-bold whitespace-nowrap ${m.color}`}>{m.value}</span>
                  <span className="text-zinc-700">|</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: TELEMETRY GRID ────────────────────────────────────────── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-8"
          >
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-2">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-mono text-emerald-400 tracking-widest uppercase">Telemetry Grid</h2>
            </motion.div>
            <motion.p variants={fadeInUp} className="text-zinc-500 font-mono text-sm">
              Real-time system metrics — updating every 2s
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {/* Panel 1 — Throughput */}
            <motion.div
              variants={scaleIn}
              className="relative rounded-xl border border-emerald-500/20 bg-zinc-900/60 backdrop-blur-sm p-5 shadow-[0_0_30px_rgba(16,185,129,0.08)] hover:shadow-[0_0_40px_rgba(16,185,129,0.15)] transition-shadow duration-300"
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent rounded-t-xl" />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-xs font-mono text-zinc-500 tracking-widest uppercase mb-1">Throughput</div>
                  <div className="text-2xl font-mono font-bold text-emerald-400">{throughputCurrent.toLocaleString("en-US")} <span className="text-sm text-zinc-500">RPS</span></div>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <span className="text-xs font-mono text-emerald-400">+4.2%</span>
                </div>
              </div>
              <div className="text-xs font-mono text-zinc-600 mb-3">Poisson λ=480 simulation</div>
              <SparklineSVG points={throughputPoints} color="#10b981" width={240} height={52} filled />
              <div className="mt-3 flex items-center justify-between text-xs font-mono text-zinc-600">
                <span>min: {Math.min(...throughputPoints.map(p => p.value)).toFixed(0)}</span>
                <span>max: {Math.max(...throughputPoints.map(p => p.value)).toFixed(0)}</span>
              </div>
            </motion.div>

            {/* Panel 2 — P99 Latency */}
            <motion.div
              variants={scaleIn}
              className="relative rounded-xl border border-cyan-500/20 bg-zinc-900/60 backdrop-blur-sm p-5 shadow-[0_0_30px_rgba(6,182,212,0.08)] hover:shadow-[0_0_40px_rgba(6,182,212,0.15)] transition-shadow duration-300"
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent rounded-t-xl" />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-xs font-mono text-zinc-500 tracking-widest uppercase mb-1">P99 Latency</div>
                  <div className="text-2xl font-mono font-bold text-cyan-400">{p99Current} <span className="text-sm text-zinc-500">ms</span></div>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/20">
                  <TrendingDown className="w-3 h-3 text-cyan-400" />
                  <span className="text-xs font-mono text-cyan-400">-12ms</span>
                </div>
              </div>
              <div className="text-xs font-mono text-zinc-600 mb-3">Histogram — last 20 samples</div>
              <BarSparkline points={p99Points} color="#06b6d4" width={240} height={52} />
              <div className="mt-3 flex items-center justify-between text-xs font-mono text-zinc-600">
                <span>p50: {(p99Current * 0.6).toFixed(0)}ms</span>
                <span>p99: {p99Current}ms</span>
              </div>
            </motion.div>

            {/* Panel 3 — Flakiness */}
            <motion.div
              variants={scaleIn}
              className="relative rounded-xl border border-amber-500/20 bg-zinc-900/60 backdrop-blur-sm p-5 shadow-[0_0_30px_rgba(245,158,11,0.08)] hover:shadow-[0_0_40px_rgba(245,158,11,0.15)] transition-shadow duration-300"
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent rounded-t-xl" />
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-xs font-mono text-zinc-500 tracking-widest uppercase mb-1">Flakiness Index</div>
                  <div className="text-2xl font-mono font-bold text-amber-400">{(flakinessCurrent * 100).toFixed(3)} <span className="text-sm text-zinc-500">%</span></div>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded bg-amber-500/10 border border-amber-500/20">
                  <TrendingDown className="w-3 h-3 text-amber-400" />
                  <span className="text-xs font-mono text-amber-400">-0.01%</span>
                </div>
              </div>
              <div className="text-xs font-mono text-zinc-600 mb-3">σ² × 0.024 variance model</div>
              <SparklineSVG points={flakinessPoints} color="#f59e0b" width={240} height={52} filled />
              <div className="mt-3 flex items-center justify-between text-xs font-mono text-zinc-600">
                <span>σ²: {(flakinessCurrent / 0.024).toFixed(3)}</span>
                <span>target: &lt;0.5%</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 4: EXPERTISE PILLARS ────────────────────────────────────── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-10"
          >
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-mono text-emerald-400 tracking-widest uppercase">Expertise Pillars</h2>
            </motion.div>
            <motion.p variants={fadeInUp} className="text-zinc-500 font-mono text-sm">
              Core competencies powering mission-critical quality engineering
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {EXPERTISE_PILLARS.map((pillar) => {
              const colors = pillarColorMap[pillar.color];
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.label}
                  variants={scaleIn}
                  className={`relative rounded-xl border ${colors.border} bg-zinc-900/60 backdrop-blur-sm p-6 ${colors.glow} hover:scale-[1.02] transition-transform duration-200 cursor-default`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg ${colors.bg} border ${colors.border} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${colors.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-3 mb-1">
                        <span className={`text-3xl font-mono font-bold ${colors.text}`}>{pillar.value}</span>
                        <span className="text-xs font-mono text-zinc-500">{pillar.sub}</span>
                      </div>
                      <div className="text-sm font-semibold text-zinc-200 mb-2">{pillar.label}</div>
                      <p className="text-xs text-zinc-500 leading-relaxed">{pillar.description}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 5: TECH STACK ────────────────────────────────────────────── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-zinc-800/40">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-10"
          >
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-2">
              <Cpu className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-mono text-emerald-400 tracking-widest uppercase">Tech Stack</h2>
            </motion.div>
            <motion.p variants={fadeInUp} className="text-zinc-500 font-mono text-sm">
              Tools and technologies across the quality engineering spectrum
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {TECH_STACK.map((skill) => {
              const colors = skillColorMap[skill.color];
              return (
                <motion.div
                  key={skill.name}
                  variants={fadeInUp}
                  className="flex items-center gap-3 p-3 rounded-lg border border-zinc-800/60 bg-zinc-900/40 hover:border-zinc-700/60 transition-colors duration-200"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-mono text-zinc-200">{skill.name}</span>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${colors.badge}`}>{skill.category}</span>
                      </div>
                      <span className="text-xs font-mono text-zinc-500">{skill.level}%</span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-zinc-800">
                      <div
                        className={`h-1 rounded-full ${colors.bar} transition-all duration-1000`}
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 6: RECENT TEST RUNS ─────────────────────────────────────── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-zinc-800/40">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-10"
          >
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-mono text-emerald-400 tracking-widest uppercase">Recent Test Runs</h2>
            </motion.div>
            <motion.p variants={fadeInUp} className="text-zinc-500 font-mono text-sm">
              Latest execution results from the Veridat QE pipeline
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 overflow-hidden"
          >
            {/* Table header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-zinc-800/60 bg-zinc-900/60">
              <div className="col-span-2 text-xs font-mono text-zinc-500 uppercase tracking-widest">Run ID</div>
              <div className="col-span-4 text-xs font-mono text-zinc-500 uppercase tracking-widest">Suite</div>
              <div className="col-span-2 text-xs font-mono text-zinc-500 uppercase tracking-widest">Status</div>
              <div className="col-span-2 text-xs font-mono text-zinc-500 uppercase tracking-widest">Duration</div>
              <div className="col-span-1 text-xs font-mono text-zinc-500 uppercase tracking-widest">Cases</div>
              <div className="col-span-1 text-xs font-mono text-zinc-500 uppercase tracking-widest">Time</div>
            </div>

            {/* Rows */}
            {RECENT_RUNS.map((run, i) => (
              <motion.div
                key={run.id}
                variants={fadeInUp}
                className={`grid grid-cols-12 gap-4 px-5 py-4 border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/20 transition-colors duration-150 ${
                  i % 2 === 0 ? "" : "bg-zinc-900/20"
                }`}
              >
                <div className="col-span-2">
                  <span className="text-xs font-mono text-zinc-400">{run.id}</span>
                </div>
                <div className="col-span-4">
                  <span className="text-sm font-mono text-zinc-200 truncate block">{run.suite}</span>
                </div>
                <div className="col-span-2">
                  {run.status === "passed" && (
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-xs font-mono text-emerald-400">passed</span>
                    </div>
                  )}
                  {run.status === "failed" && (
                    <div className="flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5 text-red-400" />
                      <span className="text-xs font-mono text-red-400">failed</span>
                    </div>
                  )}
                  {run.status === "running" && (
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                      </span>
                      <span className="text-xs font-mono text-amber-400 animate-pulse">running</span>
                    </div>
                  )}
                </div>
                <div className="col-span-2">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-zinc-600" />
                    <span className="text-xs font-mono text-zinc-400">{run.duration}</span>
                  </div>
                </div>
                <div className="col-span-1">
                  <span className="text-xs font-mono text-zinc-400">{run.cases}</span>
                </div>
                <div className="col-span-1">
                  <span className="text-xs font-mono text-zinc-600">{run.timestamp}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Footer CTA */}
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-6 flex justify-center"
          >
            <Link
              href="/pipeline"
              className="flex items-center gap-2 px-6 py-3 rounded-lg border border-zinc-700/60 bg-zinc-900/40 hover:border-emerald-500/40 hover:bg-emerald-500/5 text-zinc-400 hover:text-emerald-400 font-mono text-sm transition-all duration-200"
            >
              <GitBranch className="w-4 h-4" />
              View Full Pipeline Gate
              <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Keyframe styles ──────────────────────────────────────────────────── */}
      <style jsx global>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
