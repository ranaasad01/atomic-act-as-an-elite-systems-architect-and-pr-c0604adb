"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import Link from "next/link";
import { Activity, Shield, Zap, Terminal, GitBranch, CheckCircle, AlertCircle, Clock, ArrowRight, Star, Mail, Code2 as Github, Briefcase as Linkedin, ChevronRight, Circle, Layers, Eye, FileCode, Settings } from 'lucide-react';
import { useEffect, useRef, useState } from "react";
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
  CANDIDATE_EMAIL,
  CANDIDATE_LINKEDIN,
  CANDIDATE_GITHUB,
} from "@/lib/data";

// ─── Inline data ────────────────────────────────────────────────────────────

const EXPERTISE_PILLARS = [
  {
    icon: "terminal",
    label: "Test Automation",
    value: "400+",
    sub: "Playwright scenarios",
    color: "emerald",
    detail:
      "End-to-end automation frameworks built with Playwright and Python, covering UI, API, and integration layers with parallel execution.",
  },
  {
    icon: "zap",
    label: "Performance Engineering",
    value: "10K",
    sub: "concurrent users sustained",
    color: "amber",
    detail:
      "JMeter and K6 load plans stress-tested to 10,000 concurrent users, with P99 latency targets enforced at the CI gate.",
  },
  {
    icon: "shield",
    label: "Chaos Engineering",
    value: "62%",
    sub: "production incidents reduced",
    color: "violet",
    detail:
      "Fault injection protocols and chaos experiments that surface hidden failure modes before they reach production.",
  },
  {
    icon: "git-branch",
    label: "CI/CD Quality Gates",
    value: "45 min",
    sub: "regression cycle (was 8 hrs)",
    color: "sky",
    detail:
      "GitHub Actions pipelines with Allure reporting, parallel sharding, and automated quality gates blocking broken builds.",
  },
];

const LIVE_METRICS = [
  { label: "Test Coverage", value: "98.7%", delta: "+0.3%", up: true },
  { label: "Pass Rate", value: "98.7%", delta: "+1.2%", up: true },
  { label: "Avg P99 Latency", value: "142ms", delta: "-18ms", up: true },
  { label: "Flakiness Index", value: "0.4%", delta: "-0.1%", up: true },
  { label: "Active Test Runs", value: "3", delta: "live", up: true },
  { label: "Defects Caught", value: "847", delta: "+12 today", up: true },
];

const TECH_STACK = [
  { name: "Playwright", cat: "Automation", level: 95 },
  { name: "Selenium", cat: "Automation", level: 90 },
  { name: "JMeter", cat: "Performance", level: 88 },
  { name: "Cypress", cat: "Automation", level: 85 },
  { name: "Postman", cat: "API", level: 92 },
  { name: "Python", cat: "Language", level: 88 },
  { name: "TypeScript", cat: "Language", level: 82 },
  { name: "Docker", cat: "DevOps", level: 80 },
  { name: "GitHub Actions", cat: "CI/CD", level: 85 },
  { name: "K6", cat: "Performance", level: 75 },
  { name: "Allure", cat: "Reporting", level: 82 },
  { name: "Mutation Testing", cat: "Advanced", level: 80 },
];

const EXPERIENCE_TIMELINE = [
  {
    role: "SQA Engineer",
    company: "DaticsAI",
    period: "2023 — Present",
    location: "Islamabad, PK",
    current: true,
    highlights: [
      "Built Playwright E2E suite covering 400+ scenarios",
      "Reduced regression cycle from 8 hrs to 45 min",
      "Chaos engineering cut production incidents by 62%",
      "JMeter plans sustaining 10,000 concurrent users",
    ],
    tech: ["Playwright", "Python", "JMeter", "GitHub Actions", "Docker"],
  },
  {
    role: "QA Engineer Intern",
    company: "TechVentures PK",
    period: "2022 — 2023",
    location: "Islamabad, PK",
    current: false,
    highlights: [
      "Authored 200+ test cases in TestRail",
      "Automated 60% of regression suite with Selenium",
      "Identified 45 critical defects during UAT",
    ],
    tech: ["Selenium", "Java", "TestRail", "JIRA", "Postman"],
  },
];

const FEATURED_PROJECTS = [
  {
    title: "Veridat Marketplace QE Platform",
    tag: "Production",
    tagColor: "emerald",
    description:
      "Full-stack quality engineering system for a data marketplace. Playwright-based E2E suite, JMeter performance harness, and GitHub Actions CI gate with Allure dashboards.",
    metrics: ["400+ scenarios", "98.7% coverage", "45 min regression"],
    tech: ["Playwright", "Python", "JMeter", "Allure", "Docker"],
    href: "/automation",
  },
  {
    title: "Chaos Engineering Protocol Suite",
    tag: "Advanced",
    tagColor: "violet",
    description:
      "Fault injection framework that simulates network partitions, latency spikes, and dependency failures. Reduced production incidents by 62% in the first quarter of deployment.",
    metrics: ["62% fewer incidents", "12 fault types", "Auto-remediation"],
    tech: ["Python", "Docker", "GitHub Actions", "K6"],
    href: "/pipeline",
  },
  {
    title: "Mutation Testing Coverage Analyzer",
    tag: "Research",
    tagColor: "amber",
    description:
      "Custom mutation testing pipeline using mutmut and Stryker to measure true test suite effectiveness beyond line coverage. Surfaces surviving mutants and weak assertion zones.",
    metrics: ["80% mutation score", "Stryker + mutmut", "CI integrated"],
    tech: ["Python", "Stryker", "mutmut", "TypeScript"],
    href: "/methodology",
  },
];

const CERTIFICATIONS = [
  { name: "ISTQB Foundation Level", issuer: "ISTQB", year: "2023" },
  { name: "Playwright Advanced Automation", issuer: "Test Automation U", year: "2023" },
  { name: "AWS Cloud Practitioner", issuer: "Amazon Web Services", year: "2024" },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function PulsingDot({ color = "emerald" }: { color?: string }) {
  const cls =
    color === "emerald"
      ? "bg-emerald-400"
      : color === "amber"
      ? "bg-amber-400"
      : color === "violet"
      ? "bg-violet-400"
      : "bg-sky-400";
  return (
    <span className="relative flex h-2 w-2">
      <span
        className={`animate-ping absolute inline-flex h-full w-full rounded-full ${cls} opacity-60`}
      />
      <span className={`relative inline-flex rounded-full h-2 w-2 ${cls}`} />
    </span>
  );
}

function IconFor({ name }: { name: string }) {
  if (name === "terminal") return <Terminal className="w-5 h-5" />;
  if (name === "zap") return <Zap className="w-5 h-5" />;
  if (name === "shield") return <Shield className="w-5 h-5" />;
  if (name === "git-branch") return <GitBranch className="w-5 h-5" />;
  return <Circle className="w-5 h-5" />;
}

function colorClasses(color: string) {
  if (color === "emerald")
    return {
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      text: "text-emerald-400",
      bar: "bg-emerald-500",
      glow: "shadow-[0_0_24px_rgba(16,185,129,0.15)]",
    };
  if (color === "amber")
    return {
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      text: "text-amber-400",
      bar: "bg-amber-500",
      glow: "shadow-[0_0_24px_rgba(245,158,11,0.15)]",
    };
  if (color === "violet")
    return {
      bg: "bg-violet-500/10",
      border: "border-violet-500/20",
      text: "text-violet-400",
      bar: "bg-violet-500",
      glow: "shadow-[0_0_24px_rgba(139,92,246,0.15)]",
    };
  return {
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    text: "text-sky-400",
    bar: "bg-sky-500",
    glow: "shadow-[0_0_24px_rgba(14,165,233,0.15)]",
  };
}

// ─── Animated Sparkline ──────────────────────────────────────────────────────

function Sparkline({ color = "#10b981" }: { color?: string }) {
  const [points, setPoints] = useState<number[]>([40, 45, 38, 52, 48, 55, 50, 60, 54, 62]);

  useEffect(() => {
    const id = setInterval(() => {
      setPoints((prev) => {
        const next = [...prev.slice(1), Math.max(20, Math.min(80, (prev[prev.length - 1] ?? 50) + (Math.random() - 0.45) * 12))];
        return next;
      });
    }, 900);
    return () => clearInterval(id);
  }, []);

  const w = 120;
  const h = 40;
  const xs = points.map((_, i) => (i / (points.length - 1)) * w);
  const ys = points.map((v) => h - (v / 100) * h);
  const d = xs.map((x, i) => `${i === 0 ? "M" : "L"} ${x} ${ys[i]}`).join(" ");

  return (
    <svg width={w} height={h} className="overflow-visible">
      <defs>
        <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`${d} L ${w} ${h} L 0 ${h} Z`}
        fill={`url(#sg-${color.replace("#", "")})`}
      />
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={xs[xs.length - 1] ?? 0} cy={ys[ys.length - 1] ?? 0} r="3" fill={color} />
    </svg>
  );
}

// ─── Telemetry Bar ───────────────────────────────────────────────────────────

function TelemetryBar() {
  const [metrics, setMetrics] = useState(
    LIVE_METRICS.map((m) => ({ ...m }))
  );

  useEffect(() => {
    const id = setInterval(() => {
      setMetrics((prev) =>
        prev.map((m) => ({ ...m }))
      );
    }, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex gap-3 min-w-max px-1 py-1">
        {metrics.map((m, i) => (
          <div
            key={i}
            className="flex items-center gap-3 px-4 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800/60 backdrop-blur-sm"
          >
            <PulsingDot color={m.up ? "emerald" : "amber"} />
            <span className="text-xs font-mono text-zinc-500">{m.label}</span>
            <span className="text-sm font-mono font-bold text-zinc-100">{m.value}</span>
            <span className={`text-xs font-mono ${m.up ? "text-emerald-400" : "text-red-400"}`}>
              {m.delta}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Grid Matrix Background ──────────────────────────────────────────────────

function GridMatrix() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,1) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,1) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#09090b]" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-violet-500/4 blur-[80px]" />
    </div>
  );
}

// ─── Hero Section ────────────────────────────────────────────────────────────

function HeroSection() {
  const shouldReduce = useReducedMotion();

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: shouldReduce ? 0 : 0.12, delayChildren: 0.1 },
    },
  };

  return (
    <section className="relative min-h-screen flex flex-col justify-center pt-24 pb-16 overflow-hidden">
      <GridMatrix />

      {/* Telemetry bar */}
      <div className="relative z-10 mb-12">
        <TelemetryBar />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center"
        >
          {/* Left: Identity */}
          <div className="space-y-8">
            {/* Status badge */}
            <motion.div variants={fadeInUp} className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-sm">
                <PulsingDot color="emerald" />
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                  Available for Opportunities
                </span>
              </div>
            </motion.div>

            {/* Name + role */}
            <motion.div variants={fadeInUp} className="space-y-3">
              <div className="text-xs font-mono text-zinc-500 tracking-[0.3em] uppercase">
                Quality Engineering Command Center
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-zinc-100 leading-[1.05]">
                {CANDIDATE_NAME}
              </h1>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xl font-mono text-emerald-400">{CANDIDATE_ROLE}</span>
                <span className="text-zinc-600">at</span>
                <span className="text-xl font-mono text-zinc-300">{CANDIDATE_COMPANY}</span>
              </div>
            </motion.div>

            {/* Bio */}
            <motion.p
              variants={fadeInUp}
              className="text-base text-zinc-400 leading-relaxed max-w-lg text-pretty"
            >
              Building mission-critical quality engineering systems that catch failures before
              users do. Specializing in high-throughput automation, chaos engineering, and
              performance validation at scale. Every test is a contract. Every pipeline is a
              promise.
            </motion.p>

            {/* Key stats row */}
            <motion.div variants={fadeInUp} className="grid grid-cols-3 gap-4">
              {[
                { v: "400+", l: "Test Scenarios" },
                { v: "98.7%", l: "Coverage" },
                { v: "62%", l: "Incidents Reduced" },
              ].map((s) => (
                <div key={s.l} className="space-y-1">
                  <div className="text-2xl font-bold font-mono text-zinc-100">{s.v}</div>
                  <div className="text-xs font-mono text-zinc-500">{s.l}</div>
                </div>
              ))}
            </motion.div>

            {/* CTAs */}
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-3">
              <Link
                href="/automation"
                className="group flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono font-semibold text-sm transition-all duration-200 shadow-[0_0_24px_rgba(16,185,129,0.3)] hover:shadow-[0_0_32px_rgba(16,185,129,0.5)]"
              >
                View Automation Suite
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
              </Link>
              <Link
                href="/pipeline"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 hover:border-zinc-600 text-zinc-300 font-mono text-sm transition-all duration-200"
              >
                Pipeline Gate
                <ChevronRight className="w-4 h-4" />
              </Link>
            </motion.div>

            {/* Contact links */}
            <motion.div variants={fadeInUp} className="flex items-center gap-4">
              <a
                href={CANDIDATE_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200"
              >
                <Linkedin className="w-4 h-4" />
                LinkedIn
              </a>
              <a
                href={CANDIDATE_GITHUB}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200"
              >
                <Github className="w-4 h-4" />
                GitHub
              </a>
              <a
                href={`mailto:${CANDIDATE_EMAIL}`}
                className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200"
              >
                <Mail className="w-4 h-4" />
                {CANDIDATE_EMAIL}
              </a>
            </motion.div>
          </div>

          {/* Right: Live telemetry panel */}
          <motion.div variants={slideInRight} className="space-y-4">
            {/* System health card */}
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/60 backdrop-blur-sm p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-mono text-zinc-400 tracking-widest uppercase">
                    Live Telemetry
                  </span>
                </div>
                <PulsingDot color="emerald" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Throughput", value: "1,247 RPS", color: "#10b981" },
                  { label: "P99 Latency", value: "142ms", color: "#f59e0b" },
                  { label: "Pass Rate", value: "98.7%", color: "#10b981" },
                  { label: "Flakiness", value: "0.4%", color: "#8b5cf6" },
                ].map((panel) => (
                  <div
                    key={panel.label}
                    className="rounded-xl bg-zinc-950/60 border border-zinc-800/40 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-zinc-500">{panel.label}</span>
                    </div>
                    <div className="text-lg font-mono font-bold text-zinc-100">{panel.value}</div>
                    <Sparkline color={panel.color} />
                  </div>
                ))}
              </div>
            </div>

            {/* Recent test runs */}
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/60 backdrop-blur-sm p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-2 mb-3">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-mono text-zinc-400 tracking-widest uppercase">
                  Recent Runs
                </span>
              </div>
              <div className="space-y-2">
                {[
                  { suite: "E2E — Checkout Flow", status: "passed", time: "2m 14s", count: "84/84" },
                  { suite: "API — Auth Service", status: "passed", time: "38s", count: "120/120" },
                  { suite: "Perf — Load Spike", status: "running", time: "1m 02s", count: "—" },
                  { suite: "Unit — Data Parser", status: "failed", time: "12s", count: "47/49" },
                ].map((run, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-1.5 border-b border-zinc-800/40 last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      {run.status === "passed" && <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      {run.status === "failed" && <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />}
                      {run.status === "running" && <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-spin" />}
                      <span className="text-xs font-mono text-zinc-400">{run.suite}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-zinc-600">{run.time}</span>
                      <span
                        className={`text-xs font-mono ${
                          run.status === "passed"
                            ? "text-emerald-400"
                            : run.status === "failed"
                            ? "text-red-400"
                            : "text-amber-400"
                        }`}
                      >
                        {run.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Expertise Pillars ───────────────────────────────────────────────────────

function ExpertiseSection() {
  return (
    <section id="expertise" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-16"
        >
          {/* Header */}
          <motion.div variants={fadeInUp} className="max-w-2xl space-y-4">
            <div className="text-xs font-mono text-emerald-400 tracking-[0.3em] uppercase">
              Core Expertise
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-100 text-balance">
              Engineering Quality at Every Layer
            </h2>
            <p className="text-base text-zinc-400 leading-relaxed">
              From unit tests to chaos experiments, every discipline is practiced with
              production-grade rigor. Quality is not a phase. It is a continuous system.
            </p>
          </motion.div>

          {/* Asymmetric bento grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXPERTISE_PILLARS.map((pillar, i) => {
              const c = colorClasses(pillar.color);
              return (
                <motion.div
                  key={pillar.label}
                  variants={scaleIn}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`relative rounded-2xl border ${c.border} ${c.bg} p-6 space-y-4 backdrop-blur-sm ${c.glow} transition-all duration-300 ${i === 0 ? "lg:col-span-2" : ""}`}
                >
                  <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center ${c.text}`}>
                    <IconFor name={pillar.icon} />
                  </div>
                  <div>
                    <div className={`text-3xl font-bold font-mono ${c.text}`}>{pillar.value}</div>
                    <div className="text-xs font-mono text-zinc-500 mt-0.5">{pillar.sub}</div>
                  </div>
                  <div className="text-sm font-semibold text-zinc-200">{pillar.label}</div>
                  <p className="text-xs text-zinc-500 leading-relaxed">{pillar.detail}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Tech Stack Section ──────────────────────────────────────────────────────

function TechStackSection() {
  const catColors: Record<string, string> = {
    Automation: "emerald",
    Performance: "amber",
    API: "sky",
    Language: "violet",
    DevOps: "sky",
    "CI/CD": "emerald",
    Reporting: "amber",
    Advanced: "violet",
  };

  return (
    <section id="skills" className="relative py-24 md:py-32 bg-zinc-950/40">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: "linear-gradient(rgba(16,185,129,1) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,1) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-16"
        >
          <motion.div variants={slideInLeft} className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-mono text-emerald-400 tracking-[0.3em] uppercase">
                Technical Arsenal
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-100 text-balance">
                Tools That Ship Confidence
              </h2>
            </div>
            <p className="text-sm text-zinc-500 font-mono max-w-xs leading-relaxed">
              Proficiency levels measured against production usage, not tutorials.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TECH_STACK.map((skill, i) => {
              const color = catColors[skill.cat] ?? "emerald";
              const c = colorClasses(color);
              return (
                <motion.div
                  key={skill.name}
                  variants={fadeInUp}
                  className="rounded-xl bg-zinc-900/50 border border-zinc-800/50 p-4 space-y-3 hover:border-zinc-700/60 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-mono font-semibold text-zinc-200">{skill.name}</span>
                    <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${c.bg} ${c.text} border ${c.border}`}>
                      {skill.cat}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="h-1.5 flex-1 rounded-full bg-zinc-800 overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${c.bar}`}
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.level}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: i * 0.04, ease: "easeOut" }}
                        />
                      </div>
                      <span className="text-xs font-mono text-zinc-500 ml-3 w-8 text-right">{skill.level}%</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Experience Timeline ─────────────────────────────────────────────────────

function ExperienceSection() {
  return (
    <section id="experience" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-16"
        >
          <motion.div variants={fadeInUp} className="space-y-3">
            <div className="text-xs font-mono text-emerald-400 tracking-[0.3em] uppercase">
              Career Timeline
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-100 text-balance">
              Where the Work Happened
            </h2>
          </motion.div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-500/40 via-zinc-700/40 to-transparent hidden md:block" />

            <div className="space-y-8">
              {EXPERIENCE_TIMELINE.map((exp, i) => (
                <motion.div
                  key={i}
                  variants={slideInLeft}
                  className="relative md:pl-16"
                >
                  {/* Timeline dot */}
                  <div className="absolute left-4 top-6 hidden md:flex">
                    <div className={`w-4 h-4 rounded-full border-2 ${exp.current ? "border-emerald-400 bg-emerald-400/20" : "border-zinc-600 bg-zinc-800"} flex items-center justify-center`}>
                      {exp.current && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/50 p-6 space-y-5 hover:border-zinc-700/60 transition-all duration-200 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.2)]">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="text-lg font-bold text-zinc-100 font-mono">{exp.role}</h3>
                          {exp.current && (
                            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              Current
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-mono text-emerald-400">{exp.company}</span>
                          <span className="text-zinc-600 text-xs">•</span>
                          <span className="text-xs font-mono text-zinc-500">{exp.location}</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-zinc-500 shrink-0">{exp.period}</span>
                    </div>

                    <ul className="space-y-2">
                      {exp.highlights.map((h, j) => (
                        <li key={j} className="flex items-start gap-2">
                          <ChevronRight className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                          <span className="text-sm text-zinc-400 leading-relaxed">{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-2">
                      {exp.tech.map((t) => (
                        <span
                          key={t}
                          className="text-xs font-mono px-2.5 py-1 rounded-lg bg-zinc-800/60 border border-zinc-700/40 text-zinc-400"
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
        </motion.div>
      </div>
    </section>
  );
}

// ─── Featured Projects ───────────────────────────────────────────────────────

function ProjectsSection() {
  return (
    <section id="projects" className="relative py-24 md:py-32 bg-zinc-950/40">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full bg-violet-500/4 blur-[100px]" />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="space-y-16"
        >
          <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-mono text-emerald-400 tracking-[0.3em] uppercase">
                Featured Work
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-100 text-balance">
                Systems Built. Failures Prevented.
              </h2>
            </div>
            <Link
              href="/automation"
              className="group flex items-center gap-2 text-sm font-mono text-emerald-400 hover:text-emerald-300 transition-colors duration-200 shrink-0"
            >
              View full automation suite
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {FEATURED_PROJECTS.map((proj, i) => {
              const tagC =
                proj.tagColor === "emerald"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : proj.tagColor === "violet"
                  ? "bg-violet-500/10 text-violet-400 border-violet-500/20"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/20";

              return (
                <motion.div
                  key={proj.title}
                  variants={scaleIn}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className={`group relative rounded-2xl bg-zinc-900/60 border border-zinc-800/60 p-6 space-y-5 backdrop-blur-sm hover:border-zinc-700/60 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)] ${i === 0 ? "lg:col-span-2" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-zinc-100 font-mono leading-snug">{proj.title}</h3>
                    <span className={`text-xs font-mono px-2 py-0.5 rounded-full border shrink-0 ${tagC}`}>
                      {proj.tag}
                    </span>
                  </div>

                  <p className="text-sm text-zinc-400 leading-relaxed">{proj.description}</p>

                  <div className="flex flex-wrap gap-2">
                    {proj.metrics.map((m) => (
                      <span
                        key={m}
                        className="flex items-center gap-1.5 text-xs font-mono text-zinc-300 px-2.5 py-1 rounded-lg bg-zinc-800/50 border border-zinc-700/30"
                      >
                        <Star className="w-3 h-3 text-emerald-400" />
                        {m}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {proj.tech.map((t) => (
                      <span
                        key={t}
                        className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800/60 text-zinc-500"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={proj.href}
                    className="group/link flex items-center gap-2 text-xs font-mono text-emerald-400 hover:text-emerald-300 transition-colors duration-200"
                  >
                    Explore in depth
                    <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform duration-200" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Certifications + CTA ────────────────────────────────────────────────────

function CredentialsAndCTA() {
  return (
    <section id="contact" className="relative py-24 md:py-32">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-emerald-500/4 blur-[120px]" />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start"
        >
          {/* Certifications */}
          <motion.div variants={slideInLeft} className="space-y-8">
            <div className="space-y-3">
              <div className="text-xs font-mono text-emerald-400 tracking-[0.3em] uppercase">
                Credentials
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-100 text-balance">
                Verified. Tested. Trusted.
              </h2>
            </div>

            <div className="space-y-3">
              {CERTIFICATIONS.map((cert, i) => (
                <motion.div
                  key={i}
                  variants={fadeInUp}
                  className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50 hover:border-zinc-700/60 transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-mono font-semibold text-zinc-200 truncate">{cert.name}</div>
                    <div className="text-xs font-mono text-zinc-500">{cert.issuer}</div>
                  </div>
                  <span className="text-xs font-mono text-zinc-600 shrink-0">{cert.year}</span>
                </motion.div>
              ))}
            </div>

            {/* Quick nav to methodology */}
            <Link
              href="/methodology"
              className="group flex items-center gap-2 text-sm font-mono text-zinc-400 hover:text-emerald-400 transition-colors duration-200"
            >
              <Layers className="w-4 h-4" />
              Deep-dive into testing methodology
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </Link>
          </motion.div>

          {/* CTA card */}
          <motion.div variants={slideInRight}>
            <div className="relative rounded-2xl bg-zinc-900/60 border border-emerald-500/20 p-8 space-y-6 shadow-[0_0_48px_rgba(16,185,129,0.08)] backdrop-blur-sm overflow-hidden">
              {/* Glow accent */}
              <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-emerald-500/8 blur-[60px] pointer-events-none" />

              <div className="relative space-y-2">
                <div className="text-xs font-mono text-emerald-400 tracking-[0.3em] uppercase">
                  Open to Opportunities
                </div>
                <h3 className="text-2xl font-bold text-zinc-100 tracking-tight">
                  Let's Build Something That Doesn't Break
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Looking for a quality engineer who treats testing as a first-class engineering
                  discipline? Let's talk about your quality challenges.
                </p>
              </div>

              <div className="relative space-y-3">
                <a
                  href={`mailto:${CANDIDATE_EMAIL}`}
                  className="group flex items-center justify-between w-full px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-mono font-semibold text-sm transition-all duration-200 shadow-[0_0_24px_rgba(16,185,129,0.3)] hover:shadow-[0_0_32px_rgba(16,185,129,0.5)]"
                >
                  <span className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Send a Message
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </a>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={CANDIDATE_LINKEDIN}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800/60 hover:bg-zinc-700/60 border border-zinc-700/40 hover:border-zinc-600/60 text-zinc-300 font-mono text-sm transition-all duration-200"
                  >
                    <Linkedin className="w-4 h-4" />
                    LinkedIn
                  </a>
                  <a
                    href={CANDIDATE_GITHUB}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800/60 hover:bg-zinc-700/60 border border-zinc-700/40 hover:border-zinc-600/60 text-zinc-300 font-mono text-sm transition-all duration-200"
                  >
                    <Github className="w-4 h-4" />
                    GitHub
                  </a>
                </div>
              </div>

              {/* Quick links to pages */}
              <div className="relative pt-4 border-t border-zinc-800/60 grid grid-cols-2 gap-2">
                {[
                  { label: "Automation Suite", href: "/automation", icon: "terminal" },
                  { label: "Pipeline Gate", href: "/pipeline", icon: "git-branch" },
                  { label: "Methodology", href: "/methodology", icon: "layers" },
                  { label: "Live Telemetry", href: "#expertise", icon: "activity" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200 py-1"
                  >
                    <ChevronRight className="w-3 h-3 text-zinc-700" />
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#09090b] text-zinc-100 overflow-x-hidden">
      <HeroSection />
      <ExpertiseSection />
      <TechStackSection />
      <ExperienceSection />
      <ProjectsSection />
      <CredentialsAndCTA />
    </main>
  );
}