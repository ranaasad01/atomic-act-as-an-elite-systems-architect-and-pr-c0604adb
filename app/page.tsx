"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Activity, Mail, Phone, MapPin, ExternalLink, CheckCircle, XCircle, Clock, Zap, Shield, GitBranch, Terminal, TrendingUp, ChevronRight, Code2, Globe, BarChart3, Cpu, Radio } from 'lucide-react';
import { fadeInUp, fadeIn, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import {
  CANDIDATE_NAME,
  CANDIDATE_ROLE,
  CANDIDATE_COMPANY,
  CANDIDATE_EMAIL,
  CANDIDATE_PHONE,
  CANDIDATE_LOCATION,
} from "@/lib/data";
import { useMetricsStore } from "@/store/useMetricsStore";

// ─── Types ───────────────────────────────────────────────────────────────────

interface SparkPoint {
  value: number;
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
  { name: "Selenium", category: "Automation", level: 85, color: "emerald" },
  { name: "TypeScript", category: "Language", level: 82, color: "cyan" },
  { name: "Git", category: "DevOps", level: 90, color: "emerald" },
  { name: "MySQL", category: "Database", level: 85, color: "cyan" },
  { name: "MongoDB", category: "Database", level: 75, color: "amber" },
  { name: "ClickUp", category: "Management", level: 90, color: "amber" },
  { name: "Agile/Scrum", category: "Methodology", level: 88, color: "emerald" },
];

const QUICK_NAV = [
  {
    href: "/automation",
    label: "Automation Suite",
    description: "BiHelix 3D test runner, live terminal logs, Playwright & JMeter streams.",
    icon: Terminal,
    color: "emerald",
    badge: "LIVE",
  },
  {
    href: "/pipeline",
    label: "Pipeline Gate",
    description: "DevOps conveyor pipeline with chaos controls and fault injection.",
    icon: GitBranch,
    color: "cyan",
    badge: null,
  },
  {
    href: "/methodology",
    label: "Methodology",
    description: "Mutation testing math, property-based testing, and 3D skill tag cloud.",
    icon: BarChart3,
    color: "amber",
    badge: null,
  },
];

// ─── Sparkline SVG ────────────────────────────────────────────────────────────

function Sparkline({
  data,
  color,
  height = 60,
  width = 200,
}: {
  data: number[];
  color: string;
  height?: number;
  width?: number;
}) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1);
  const points = data
    .map((v, i) => {
      const x = i * step;
      const y = height - ((v - min) / range) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      style={{ height }}
      preserveAspectRatio="none"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── Color helpers ────────────────────────────────────────────────────────────

function healthColor(h: number): string {
  if (h >= 80) return "#10b981";
  if (h >= 60) return "#f59e0b";
  return "#ef4444";
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MissionControlPage() {
  // ── Store ──
  const systemHealth = useMetricsStore((s) => s.systemHealth);
  const activeTestRun = useMetricsStore((s) => s.activeTestRun);
  const p99Latency = useMetricsStore((s) => s.p99Latency);
  const passedCount = useMetricsStore((s) => s.passedCount);
  const failedCount = useMetricsStore((s) => s.failedCount);
  const tickMetrics = useMetricsStore((s) => s.tickMetrics);

  // ── Local sparkline state ──
  const [throughputData, setThroughputData] = useState<number[]>(
    Array.from({ length: 20 }, () => 80 + Math.floor(Math.random() * 70))
  );
  const [flakinessData, setFlakinessData] = useState<number[]>(
    Array.from({ length: 20 }, () => Math.random() * 5)
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Tick metrics every 2s ──
  useEffect(() => {
    const id = setInterval(() => {
      tickMetrics();
    }, 2000);
    return () => clearInterval(id);
  }, [tickMetrics]);

  // ── Update sparklines every 1.5s ──
  useEffect(() => {
    const id = setInterval(() => {
      // Poisson-ish throughput
      setThroughputData((prev) => {
        const next = [...prev.slice(1)];
        const lambda = 10;
        let k = 0;
        let p = 1;
        const L = Math.exp(-lambda);
        do {
          k++;
          p *= Math.random();
        } while (p > L);
        const rps = Math.max(50, Math.min(150, (k - 1) * 8 + 60));
        next.push(rps);
        return next;
      });
      // Flakiness variance
      setFlakinessData((prev) => {
        const next = [...prev.slice(1)];
        const sigma2 = Math.random() * 4;
        next.push(sigma2 * 0.024 * 100);
        return next;
      });
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const currentThroughput = throughputData[throughputData.length - 1] ?? 0;
  const currentLatency = p99Latency[p99Latency.length - 1] ?? 0;
  const currentFlakiness = flakinessData[flakinessData.length - 1] ?? 0;

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* ═══════════════════════════════════════════════════════════════════════
          1. HERO SECTION
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden pt-24 pb-16">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/40 via-[#09090b] to-cyan-950/20 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-emerald-500/8 rounded-full blur-[140px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          >
            {/* Left: Profile */}
            <motion.div variants={slideInLeft} className="space-y-6">
              {/* System Online badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                  System Online
                </span>
              </div>

              {/* Name */}
              <div>
                <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight tracking-tight">
                  {CANDIDATE_NAME}
                </h1>
                <p className="mt-3 text-xl md:text-2xl font-mono text-emerald-400">
                  {CANDIDATE_ROLE}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-sm font-mono text-zinc-400">
                    {CANDIDATE_COMPANY} · Lahore, Pakistan
                  </span>
                </div>
              </div>

              {/* Summary */}
              <p className="text-zinc-400 leading-relaxed max-w-lg">
                SQA Engineer skilled in modern testing techniques across the entire SDLC.
                Experienced in functional, regression, usability, compatibility, exploratory,
                and performance testing using Postman, JMeter, and Playwright. Currently
                leading quality engineering for the Veridat Data Marketplace at DaticsAI.
              </p>

              {/* Contact links */}
              <div className="flex flex-wrap gap-4">
                <a
                  href={`mailto:${CANDIDATE_EMAIL}`}
                  className="flex items-center gap-2 text-sm font-mono text-zinc-400 hover:text-emerald-400 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  {CANDIDATE_EMAIL}
                </a>
                <a
                  href={`tel:${CANDIDATE_PHONE}`}
                  className="flex items-center gap-2 text-sm font-mono text-zinc-400 hover:text-emerald-400 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  {CANDIDATE_PHONE}
                </a>
                <span className="flex items-center gap-2 text-sm font-mono text-zinc-400">
                  <MapPin className="w-4 h-4" />
                  {CANDIDATE_LOCATION}
                </span>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/automation"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-sm transition-all duration-200 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]"
                >
                  <Terminal className="w-4 h-4" />
                  View Automation Suite
                </Link>
                <Link
                  href="/pipeline"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-semibold text-sm transition-all duration-200"
                >
                  <GitBranch className="w-4 h-4" />
                  Pipeline Gate
                </Link>
              </div>
            </motion.div>

            {/* Right: Stats panel */}
            <motion.div variants={slideInRight} className="space-y-4">
              {/* Health ring card */}
              <div className="rounded-2xl border border-emerald-500/20 bg-zinc-900/60 backdrop-blur-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">System Health</span>
                  <Activity className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="flex items-end gap-4">
                  <span
                    className="text-6xl font-bold font-mono"
                    style={{ color: mounted ? healthColor(systemHealth) : "#10b981" }}
                  >
                    {mounted ? systemHealth.toFixed(1) : "97.4"}
                  </span>
                  <span className="text-zinc-500 font-mono mb-2">%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-zinc-800 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: mounted ? healthColor(systemHealth) : "#10b981" }}
                    initial={{ width: 0 }}
                    animate={{ width: `${mounted ? systemHealth : 97.4}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
              </div>

              {/* Mini stat cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-500/20 bg-zinc-900/60 p-4 text-center">
                  <CheckCircle className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                  <div className="text-2xl font-bold font-mono text-emerald-400">
                    {mounted ? passedCount : 312}
                  </div>
                  <div className="text-xs font-mono text-zinc-500">Passed</div>
                </div>
                <div className="rounded-xl border border-red-500/20 bg-zinc-900/60 p-4 text-center">
                  <XCircle className="w-5 h-5 text-red-400 mx-auto mb-1" />
                  <div className="text-2xl font-bold font-mono text-red-400">
                    {mounted ? failedCount : 4}
                  </div>
                  <div className="text-xs font-mono text-zinc-500">Failed</div>
                </div>
                <div className="rounded-xl border border-amber-500/20 bg-zinc-900/60 p-4 text-center">
                  <Radio className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                  <div className="text-sm font-bold font-mono text-amber-400 mt-1">
                    {mounted ? (activeTestRun ? "ACTIVE" : "IDLE") : "ACTIVE"}
                  </div>
                  <div className="text-xs font-mono text-zinc-500">Test Run</div>
                </div>
              </div>

              {/* Terminal preview */}
              <div className="rounded-xl border border-zinc-700/50 bg-black/60 p-4 font-mono text-xs">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-zinc-600 ml-2">veridat-e2e.log</span>
                </div>
                <div className="space-y-1 text-[11px]">
                  <div>
                    <span className="text-emerald-400">✓</span>
                    <span className="text-zinc-400"> veridat.auth.login_valid </span>
                    <span className="text-zinc-600">342ms</span>
                  </div>
                  <div>
                    <span className="text-emerald-400">✓</span>
                    <span className="text-zinc-400"> veridat.payment.stripe_flow </span>
                    <span className="text-zinc-600">743ms</span>
                  </div>
                  <div>
                    <span className="text-amber-400">●</span>
                    <span className="text-zinc-400"> veridat.upload.cloud_gdrive </span>
                    <span className="text-amber-400">running…</span>
                  </div>
                  <div>
                    <span className="text-red-400">✗</span>
                    <span className="text-zinc-400"> veridat.chat.msg_ordering </span>
                    <span className="text-red-400">FAILED</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-emerald-400">$</span>
                    <span className="text-zinc-500">playwright test --reporter=allure</span>
                    <span className="w-1.5 h-3 bg-emerald-400 animate-pulse ml-0.5" />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          2. LIVE TELEMETRY STRIP
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-6 border-y border-zinc-800/60 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {/* System Health */}
            <motion.div
              variants={scaleIn}
              className="rounded-xl border border-zinc-700/50 bg-zinc-900/80 p-4"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Health</span>
                <Cpu className="w-3.5 h-3.5 text-zinc-600" />
              </div>
              <div
                className="text-2xl font-bold font-mono"
                style={{ color: mounted ? healthColor(systemHealth) : "#10b981" }}
              >
                {mounted ? systemHealth.toFixed(1) : "97.4"}%
              </div>
              <div className="text-xs font-mono text-zinc-600 mt-0.5">System Health</div>
            </motion.div>

            {/* Tests Passed */}
            <motion.div
              variants={scaleIn}
              className="rounded-xl border border-emerald-500/20 bg-zinc-900/80 p-4"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Passed</span>
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="text-2xl font-bold font-mono text-emerald-400">
                {mounted ? passedCount : 312}
              </div>
              <div className="text-xs font-mono text-zinc-600 mt-0.5">Tests Passed</div>
            </motion.div>

            {/* Tests Failed */}
            <motion.div
              variants={scaleIn}
              className="rounded-xl border border-red-500/20 bg-zinc-900/80 p-4"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Failed</span>
                <XCircle className="w-3.5 h-3.5 text-red-500" />
              </div>
              <div className="text-2xl font-bold font-mono text-red-400">
                {mounted ? failedCount : 4}
              </div>
              <div className="text-xs font-mono text-zinc-600 mt-0.5">Tests Failed</div>
            </motion.div>

            {/* Active Test Run */}
            <motion.div
              variants={scaleIn}
              className="rounded-xl border border-amber-500/20 bg-zinc-900/80 p-4"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Status</span>
                <Radio className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    mounted && activeTestRun ? "bg-amber-400 animate-pulse" : "bg-zinc-600"
                  }`}
                />
                <span
                  className={`text-lg font-bold font-mono ${
                    mounted && activeTestRun ? "text-amber-400" : "text-zinc-500"
                  }`}
                >
                  {mounted ? (activeTestRun ? "ACTIVE" : "IDLE") : "ACTIVE"}
                </span>
              </div>
              <div className="text-xs font-mono text-zinc-600 mt-0.5">Active Test Run</div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          3. EXPERTISE PILLARS
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1 h-6 bg-emerald-500 rounded-full" />
              <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">Core Expertise</span>
            </div>
            <h2 className="text-3xl font-bold text-white">Engineering Pillars</h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {EXPERTISE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const colorMap: Record<string, { border: string; bg: string; text: string; icon: string }> = {
                emerald: {
                  border: "border-emerald-500/25",
                  bg: "bg-emerald-500/10",
                  text: "text-emerald-400",
                  icon: "text-emerald-400",
                },
                amber: {
                  border: "border-amber-500/25",
                  bg: "bg-amber-500/10",
                  text: "text-amber-400",
                  icon: "text-amber-400",
                },
                violet: {
                  border: "border-violet-500/25",
                  bg: "bg-violet-500/10",
                  text: "text-violet-400",
                  icon: "text-violet-400",
                },
                cyan: {
                  border: "border-cyan-500/25",
                  bg: "bg-cyan-500/10",
                  text: "text-cyan-400",
                  icon: "text-cyan-400",
                },
              };
              const c = colorMap[pillar.color] ?? colorMap.emerald;
              return (
                <motion.div
                  key={pillar.label}
                  variants={scaleIn}
                  className={`rounded-2xl border ${c.border} bg-zinc-900/70 p-6 flex flex-col gap-3 hover:bg-zinc-900/90 transition-colors duration-200`}
                >
                  <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${c.icon}`} />
                  </div>
                  <div>
                    <div className={`text-3xl font-bold font-mono ${c.text}`}>{pillar.value}</div>
                    <div className="text-xs font-mono text-zinc-500 mt-0.5">{pillar.sub}</div>
                  </div>
                  <div className="text-sm font-semibold text-white">{pillar.label}</div>
                  <p className="text-xs text-zinc-500 leading-relaxed">{pillar.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          4. TELEMETRY GRID (Sparklines)
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 border-t border-zinc-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1 h-6 bg-cyan-500 rounded-full" />
              <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Live Telemetry</span>
            </div>
            <h2 className="text-3xl font-bold text-white">System Metrics</h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {/* Throughput RPS */}
            <motion.div
              variants={fadeInUp}
              className="rounded-2xl border border-emerald-500/20 bg-zinc-900/70 p-5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Throughput</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-bold font-mono text-emerald-400 mb-1">
                {mounted ? Math.round(currentThroughput) : 95}
                <span className="text-sm text-zinc-500 ml-1">RPS</span>
              </div>
              <div className="text-xs font-mono text-zinc-600 mb-3">Poisson distribution model</div>
              <div className="h-16">
                {mounted && (
                  <Sparkline data={throughputData} color="#10b981" height={60} width={200} />
                )}
              </div>
            </motion.div>

            {/* P99 Latency */}
            <motion.div
              variants={fadeInUp}
              className="rounded-2xl border border-cyan-500/20 bg-zinc-900/70 p-5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">P99 Latency</span>
                <BarChart3 className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-3xl font-bold font-mono text-cyan-400 mb-1">
                {mounted ? Math.round(currentLatency) : 142}
                <span className="text-sm text-zinc-500 ml-1">ms</span>
              </div>
              <div className="text-xs font-mono text-zinc-600 mb-3">99th percentile histogram</div>
              <div className="h-16">
                {mounted && (
                  <Sparkline data={p99Latency} color="#06b6d4" height={60} width={200} />
                )}
              </div>
            </motion.div>

            {/* Flakiness Index */}
            <motion.div
              variants={fadeInUp}
              className="rounded-2xl border border-amber-500/20 bg-zinc-900/70 p-5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Flakiness Index</span>
                <Activity className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-bold font-mono text-amber-400 mb-1">
                {mounted ? currentFlakiness.toFixed(3) : "0.024"}
                <span className="text-sm text-zinc-500 ml-1">σ²</span>
              </div>
              <div className="text-xs font-mono text-zinc-600 mb-3">Variance model · 0.024σ²</div>
              <div className="h-16">
                {mounted && (
                  <Sparkline data={flakinessData} color="#f59e0b" height={60} width={200} />
                )}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          5. TECH STACK GRID
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 border-t border-zinc-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1 h-6 bg-violet-500 rounded-full" />
              <span className="text-xs font-mono text-violet-400 uppercase tracking-widest">Arsenal</span>
            </div>
            <h2 className="text-3xl font-bold text-white">Tech Stack</h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
          >
            {TECH_STACK.map((skill) => {
              const colorMap: Record<string, { border: string; bar: string; text: string; cat: string }> = {
                emerald: { border: "border-emerald-500/25", bar: "bg-emerald-500", text: "text-emerald-400", cat: "text-emerald-600" },
                amber: { border: "border-amber-500/25", bar: "bg-amber-500", text: "text-amber-400", cat: "text-amber-600" },
                cyan: { border: "border-cyan-500/25", bar: "bg-cyan-500", text: "text-cyan-400", cat: "text-cyan-600" },
                violet: { border: "border-violet-500/25", bar: "bg-violet-500", text: "text-violet-400", cat: "text-violet-600" },
              };
              const c = colorMap[skill.color] ?? colorMap.emerald;
              return (
                <motion.div
                  key={skill.name}
                  variants={scaleIn}
                  className={`rounded-xl border ${c.border} bg-zinc-900/70 p-4 hover:bg-zinc-900/90 transition-colors duration-200`}
                >
                  <div className={`text-sm font-semibold ${c.text} mb-0.5`}>{skill.name}</div>
                  <div className={`text-xs font-mono ${c.cat} mb-3`}>{skill.category}</div>
                  <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${c.bar}`}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                    />
                  </div>
                  <div className={`text-xs font-mono ${c.text} mt-1.5 text-right`}>{skill.level}%</div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          6. FEATURED PROJECT
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 border-t border-zinc-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1 h-6 bg-emerald-500 rounded-full" />
              <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">Featured Project</span>
            </div>
            <h2 className="text-3xl font-bold text-white">Veridat Data Marketplace</h2>
          </motion.div>

          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="rounded-2xl border border-emerald-500/25 bg-zinc-900/70 p-8 relative overflow-hidden">
              {/* Glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none" />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative">
                {/* Left */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                      <Globe className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Veridat Data Marketplace</div>
                      <div className="text-xs font-mono text-zinc-500">DaticsAI · Oct 2025 – Present</div>
                    </div>
                    <a
                      href="https://veridat-demo.daticsai.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto flex items-center gap-1.5 text-xs font-mono text-emerald-400 hover:text-emerald-300 transition-colors border border-emerald-500/30 rounded-lg px-3 py-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Live Demo
                    </a>
                  </div>

                  <p className="text-sm text-zinc-400 leading-relaxed">
                    Executed comprehensive end-to-end testing across Web, Desktop, and Admin Panel
                    modules. Validated complex workflows including large file uploads, folder handling,
                    cloud imports (Google Drive, OneDrive), download integrity, malware scanning,
                    and encryption/decryption pipelines.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {["E2E Testing", "API Validation", "Security", "Performance", "RBAC", "Stripe", "KYC"].map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: highlights */}
                <div className="space-y-3">
                  {[
                    { icon: CheckCircle, color: "text-emerald-400", text: "E2E testing across Web, Desktop & Admin Panel" },
                    { icon: Shield, color: "text-cyan-400", text: "OTP verification, session handling & RBAC security" },
                    { icon: Zap, color: "text-amber-400", text: "Stripe payment, KYC flows & seller/buyer onboarding" },
                    { icon: Globe, color: "text-emerald-400", text: "Cloud imports: Google Drive & OneDrive integration" },
                    { icon: Terminal, color: "text-cyan-400", text: "Real-time buyer/seller chat & message ordering" },
                    { icon: Activity, color: "text-amber-400", text: "Malware scanning & encryption/decryption validation" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.text} className="flex items-start gap-3">
                        <Icon className={`w-4 h-4 ${item.color} mt-0.5 flex-shrink-0`} />
                        <span className="text-sm text-zinc-400">{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          7. QUICK NAV
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 border-t border-zinc-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1 h-6 bg-cyan-500 rounded-full" />
              <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Navigate</span>
            </div>
            <h2 className="text-3xl font-bold text-white">Explore the Command Center</h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {QUICK_NAV.map((nav) => {
              const Icon = nav.icon;
              const colorMap: Record<string, { border: string; bg: string; text: string; badge: string }> = {
                emerald: { border: "border-emerald-500/25", bg: "bg-emerald-500/10", text: "text-emerald-400", badge: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
                cyan: { border: "border-cyan-500/25", bg: "bg-cyan-500/10", text: "text-cyan-400", badge: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
                amber: { border: "border-amber-500/25", bg: "bg-amber-500/10", text: "text-amber-400", badge: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
              };
              const c = colorMap[nav.color] ?? colorMap.emerald;
              return (
                <motion.div key={nav.href} variants={fadeInUp}>
                  <Link
                    href={nav.href}
                    className={`block rounded-2xl border ${c.border} bg-zinc-900/70 p-6 hover:bg-zinc-900/90 transition-all duration-200 group`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${c.text}`} />
                      </div>
                      {nav.badge && (
                        <span className={`px-2 py-0.5 rounded-md border text-xs font-mono ${c.badge}`}>
                          {nav.badge}
                        </span>
                      )}
                    </div>
                    <div className={`text-base font-semibold ${c.text} mb-2 group-hover:underline`}>
                      {nav.label}
                    </div>
                    <p className="text-sm text-zinc-500 leading-relaxed mb-4">{nav.description}</p>
                    <div className={`flex items-center gap-1 text-xs font-mono ${c.text}`}>
                      Enter
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
