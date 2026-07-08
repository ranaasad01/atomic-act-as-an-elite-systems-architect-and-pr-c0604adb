"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useAnimationFrame, type Variants } from "framer-motion";
import { Activity, Shield, Zap, Terminal, CheckCircle, XCircle, AlertTriangle, Code2 as Github, Briefcase as Linkedin, Mail, Clock, Cpu, Database, GitBranch, Play, BarChart2, Layers, TrendingUp, TrendingDown, Radio } from 'lucide-react';
import { useTranslations } from "next-intl";
import {
  CANDIDATE_NAME,
  CANDIDATE_ROLE,
  CANDIDATE_COMPANY,
  CANDIDATE_EMAIL,
  CANDIDATE_LINKEDIN,
  CANDIDATE_GITHUB,
} from "@/lib/data";
import { fadeInUp, fadeIn, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";

// ─── Types ───────────────────────────────────────────────────────────────────

interface SparkPoint {
  value: number;
  ts: number;
}

interface MetricPanel {
  id: string;
  label: string;
  unit: string;
  color: string;
  glowColor: string;
  points: SparkPoint[];
}

interface StatCard {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  icon: React.ReactNode;
  accent: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const EXPERTISE_TAGS = [
  "Playwright E2E",
  "Selenium Grid",
  "JMeter Load Testing",
  "Chaos Engineering",
  "API Contract Testing",
  "BDD / Gherkin",
  "CI/CD Integration",
  "Mutation Testing",
  "Property-Based Testing",
  "Docker Containerization",
  "GitHub Actions",
  "Allure Reporting",
  "Performance Profiling",
  "K6 Stress Testing",
  "TestRail Management",
];

const RECENT_RUNS = [
  { id: "RUN-4821", suite: "E2E Checkout Flow", status: "passed", duration: "2m 14s", cases: 48 },
  { id: "RUN-4820", suite: "API Contract Suite", status: "passed", duration: "0m 58s", cases: 120 },
  { id: "RUN-4819", suite: "Auth Regression", status: "failed", duration: "1m 33s", cases: 34 },
  { id: "RUN-4818", suite: "Performance Baseline", status: "passed", duration: "5m 02s", cases: 12 },
  { id: "RUN-4817", suite: "Mutation Coverage", status: "running", duration: "3m 41s", cases: 200 },
  { id: "RUN-4816", suite: "Smoke Suite", status: "passed", duration: "0m 22s", cases: 18 },
];

const SYSTEM_NODES = [
  { id: "playwright", label: "Playwright Grid", health: 99, load: 72 },
  { id: "jmeter", label: "JMeter Cluster", health: 97, load: 58 },
  { id: "api-gateway", label: "API Gateway", health: 100, load: 41 },
  { id: "chaos-engine", label: "Chaos Engine", health: 94, load: 33 },
  { id: "allure", label: "Allure Reporter", health: 100, load: 18 },
  { id: "ci-runner", label: "CI Runner Pool", health: 96, load: 85 },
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

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

// ─── QuantumSphere ────────────────────────────────────────────────────────────

function QuantumSphere({ p99, faultActive }: { p99: number; faultActive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const timeRef = useRef(0);

  useAnimationFrame((t) => {
    timeRef.current = t / 1000;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const baseR = Math.min(W, H) * 0.34;
    const distortion = faultActive ? 0.38 : clamp((p99 - 80) / 400, 0, 0.22);
    const time = timeRef.current;
    const POINTS = 520;

    for (let i = 0; i < POINTS; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / POINTS);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      const noise =
        Math.sin(phi * 4 + time * 1.2) * Math.cos(theta * 3 + time * 0.8) * distortion +
        (faultActive ? Math.sin(time * 8 + i * 0.1) * 0.18 : 0);

      const r = baseR * (1 + noise);
      const x = cx + r * Math.sin(phi) * Math.cos(theta);
      const y = cy + r * Math.sin(phi) * Math.sin(theta);

      const depth = Math.sin(phi) * Math.cos(theta);
      const alpha = clamp(0.15 + depth * 0.55, 0.05, 0.85);
      const size = clamp(0.8 + depth * 1.4, 0.4, 2.6);

      let hue = faultActive ? 0 : 160;
      if (faultActive) {
        hue = 0 + Math.sin(time * 6 + i * 0.05) * 20;
      } else {
        hue = 155 + noise * 60;
      }

      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, 80%, ${faultActive ? 55 : 62}%, ${alpha})`;
      ctx.fill();
    }

    // Equator ring
    ctx.beginPath();
    ctx.ellipse(cx, cy, baseR * (1 + distortion * 0.5), baseR * 0.18, 0, 0, Math.PI * 2);
    ctx.strokeStyle = faultActive
      ? `rgba(239,68,68,${0.15 + Math.sin(time * 4) * 0.1})`
      : `rgba(16,185,129,${0.12 + Math.sin(time * 1.5) * 0.06})`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Core glow
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 0.4);
    grad.addColorStop(0, faultActive ? "rgba(239,68,68,0.18)" : "rgba(16,185,129,0.14)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    frameRef.current++;
  });

  return (
    <canvas
      ref={canvasRef}
      width={340}
      height={340}
      className="w-full h-full"
      style={{ maxWidth: 340, maxHeight: 340 }}
    />
  );
}

// ─── Sparkline ────────────────────────────────────────────────────────────────

function Sparkline({
  points,
  color,
  height = 48,
}: {
  points: SparkPoint[];
  color: string;
  height?: number;
}) {
  if (!points || points.length < 2) return <div style={{ height }} />;

  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const W = 200;
  const H = height;
  const step = W / (points.length - 1);

  const pathD = points
    .map((p, i) => {
      const x = i * step;
      const y = H - ((p.value - min) / range) * (H - 4) - 2;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const areaD =
    pathD +
    ` L ${((points.length - 1) * step).toFixed(1)} ${H} L 0 ${H} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className="w-full"
      style={{ height }}
    >
      <defs>
        <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#sg-${color.replace("#", "")})`} />
      <path d={pathD} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// ─── TelemetryPanel ───────────────────────────────────────────────────────────

function TelemetryPanel({ panel }: { panel: MetricPanel }) {
  const latest = panel.points[panel.points.length - 1]?.value ?? 0;
  const prev = panel.points[panel.points.length - 2]?.value ?? latest;
  const delta = latest - prev;

  return (
    <motion.div
      variants={scaleIn}
      className="relative rounded-xl border border-zinc-800/60 bg-zinc-900/60 backdrop-blur-sm p-4 overflow-hidden"
      style={{
        boxShadow: `0 1px 2px rgba(0,0,0,0.08), 0 8px 24px -8px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(255,255,255,0.03)`,
      }}
      whileHover={{ scale: 1.015, transition: { duration: 0.2 } }}
    >
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-60"
        style={{ background: `linear-gradient(90deg, transparent, ${panel.color}, transparent)` }}
      />
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-[10px] font-mono tracking-widest uppercase text-zinc-500 mb-1">
            {panel.label}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-mono font-bold" style={{ color: panel.color }}>
              {latest.toFixed(panel.unit === "ms" ? 1 : 0)}
            </span>
            <span className="text-xs font-mono text-zinc-600">{panel.unit}</span>
          </div>
        </div>
        <div
          className={`flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-full border ${
            delta >= 0
              ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/5"
              : "text-red-400 border-red-500/20 bg-red-500/5"
          }`}
        >
          {delta >= 0 ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          {Math.abs(delta).toFixed(1)}
        </div>
      </div>
      <Sparkline points={panel.points} color={panel.color} height={44} />
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MissionControlPage() {
  const t = useTranslations();

  // ── Live metrics state ──
  const [systemHealth, setSystemHealth] = useState(98.4);
  const [p99Latency, setP99Latency] = useState(142);
  const [passedCount, setPassedCount] = useState(312);
  const [failedCount, setFailedCount] = useState(4);
  const [throughput, setThroughput] = useState(847);
  const [faultActive, setFaultActive] = useState(false);
  const [activeRunId, setActiveRunId] = useState("RUN-4817");
  const [uptime, setUptime] = useState("99.97%");
  const [mounted, setMounted] = useState(false);

  // ── Telemetry panels ──
  const [panels, setPanels] = useState<MetricPanel[]>([
    {
      id: "throughput",
      label: "Throughput (RPS)",
      unit: "rps",
      color: "#10b981",
      glowColor: "rgba(16,185,129,0.3)",
      points: Array.from({ length: 20 }, (_, i) => ({ value: 800 + i * 2, ts: i })),
    },
    {
      id: "p99",
      label: "P99 Latency",
      unit: "ms",
      color: "#f59e0b",
      glowColor: "rgba(245,158,11,0.3)",
      points: Array.from({ length: 20 }, (_, i) => ({ value: 130 + i * 0.6, ts: i })),
    },
    {
      id: "flakiness",
      label: "Flakiness Index σ²",
      unit: "%",
      color: "#8b5cf6",
      glowColor: "rgba(139,92,246,0.3)",
      points: Array.from({ length: 20 }, (_, i) => ({ value: 1.2 + Math.sin(i * 0.4) * 0.3, ts: i })),
    },
  ]);

  // ── Mount guard ──
  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Telemetry simulation ──
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      const rps = clamp(throughput + generatePoisson(3) - 1.5, 600, 1200);
      const lat = clamp(p99Latency + (Math.random() - 0.48) * 8, 80, 480);
      const flak = clamp(1.2 + Math.sin(Date.now() / 4000) * 0.4 + (Math.random() - 0.5) * 0.1, 0.3, 4.2);

      setThroughput(rps);
      setP99Latency(lat);
      setSystemHealth((h) => clamp(h + (Math.random() - 0.5) * 0.3, 91, 99.9));
      setPassedCount((p) => p + Math.floor(Math.random() * 2));
      setFailedCount((f) => (Math.random() > 0.88 ? f + 1 : f));

      setPanels((prev) =>
        prev.map((panel) => {
          let newVal = 0;
          if (panel.id === "throughput") newVal = rps;
          else if (panel.id === "p99") newVal = lat;
          else newVal = flak;
          const newPoints = [
            ...panel.points.slice(-29),
            { value: newVal, ts: Date.now() },
          ];
          return { ...panel, points: newPoints };
        })
      );
    }, 1200);
    return () => clearInterval(interval);
  }, [mounted, throughput, p99Latency]);

  // ── Fault injection ──
  const triggerFault = useCallback(() => {
    setFaultActive(true);
    setP99Latency((l) => l * 3.2);
    setSystemHealth((h) => h - 12);
    setTimeout(() => {
      setFaultActive(false);
      setP99Latency(142);
      setSystemHealth(98.4);
    }, 4000);
  }, []);

  const statCards: StatCard[] = [
    {
      label: "System Health",
      value: `${systemHealth.toFixed(1)}%`,
      delta: "+0.3%",
      positive: true,
      icon: <Shield className="w-4 h-4" />,
      accent: "emerald",
    },
    {
      label: "Tests Passed",
      value: (passedCount ?? 0).toLocaleString("en-US"),
      delta: `+${Math.floor(Math.random() * 3 + 1)}`,
      positive: true,
      icon: <CheckCircle className="w-4 h-4" />,
      accent: "emerald",
    },
    {
      label: "Tests Failed",
      value: (failedCount ?? 0).toLocaleString("en-US"),
      delta: failedCount > 5 ? "+1" : "stable",
      positive: false,
      icon: <XCircle className="w-4 h-4" />,
      accent: "red",
    },
    {
      label: "P99 Latency",
      value: `${(p99Latency ?? 0).toFixed(0)}ms`,
      delta: faultActive ? "FAULT" : "nominal",
      positive: !faultActive,
      icon: <Zap className="w-4 h-4" />,
      accent: faultActive ? "red" : "amber",
    },
    {
      label: "Throughput",
      value: `${(throughput ?? 0).toFixed(0)} rps`,
      delta: "+12 rps",
      positive: true,
      icon: <Activity className="w-4 h-4" />,
      accent: "emerald",
    },
    {
      label: "Uptime SLA",
      value: uptime,
      delta: "30d avg",
      positive: true,
      icon: <Clock className="w-4 h-4" />,
      accent: "emerald",
    },
  ];

  const accentMap: Record<string, string> = {
    emerald: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    red: "text-red-400 border-red-500/20 bg-red-500/5",
    amber: "text-amber-400 border-amber-500/20 bg-amber-500/5",
  };

  const accentIconMap: Record<string, string> = {
    emerald: "text-emerald-400",
    red: "text-red-400",
    amber: "text-amber-400",
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 overflow-x-hidden">
      {/* Grid matrix overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.6) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] pointer-events-none z-0">
        <div className="absolute inset-0 bg-emerald-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">

        {/* ── HERO ─────────────────────────────────────────────────────────── */}
        <section className="mb-16">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          >
            {/* Left: Profile */}
            <motion.div variants={slideInLeft} className="space-y-6">
              {/* Status badge */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-xs font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  MISSION CONTROL — ONLINE
                </div>
                {faultActive && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-red-500/30 bg-red-500/10 text-xs font-mono text-red-400 animate-pulse">
                    <AlertTriangle className="w-3 h-3" />
                    FAULT INJECTED
                  </div>
                )}
              </div>

              {/* Heading */}
              <div>
                <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-balance leading-[1.05]">
                  <span className="text-zinc-100">{CANDIDATE_NAME}</span>
                </h1>
                <div className="mt-3 flex items-center gap-3 flex-wrap">
                  <span className="text-lg font-mono text-emerald-400 tracking-wide">
                    {CANDIDATE_ROLE}
                  </span>
                  <span className="text-zinc-600">at</span>
                  <span className="text-lg font-mono text-zinc-300">{CANDIDATE_COMPANY}</span>
                </div>
              </div>

              {/* Bio */}
              <p className="text-zinc-400 leading-relaxed text-pretty max-w-lg">
                Building mission-critical quality engineering systems for AI-powered data platforms.
                Specializing in high-throughput test automation, chaos engineering, and performance
                validation at scale. Every release is a contract with reliability.
              </p>

              {/* Expertise tags */}
              <div className="flex flex-wrap gap-2">
                {EXPERTISE_TAGS.slice(0, 8).map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 text-[11px] font-mono rounded-md border border-zinc-700/60 bg-zinc-800/40 text-zinc-400 hover:border-emerald-500/40 hover:text-emerald-400 transition-colors duration-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Contact links */}
              <div className="flex items-center gap-3 flex-wrap">
                <a
                  href={CANDIDATE_GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-700/60 bg-zinc-800/40 text-sm font-mono text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-400 transition-all duration-200"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </a>
                <a
                  href={CANDIDATE_LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-700/60 bg-zinc-800/40 text-sm font-mono text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-400 transition-all duration-200"
                >
                  <Linkedin className="w-4 h-4" />
                  LinkedIn
                </a>
                <a
                  href={`mailto:${CANDIDATE_EMAIL}`}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/8 text-sm font-mono text-emerald-400 hover:bg-emerald-500/15 hover:border-emerald-500/60 transition-all duration-200"
                >
                  <Mail className="w-4 h-4" />
                  Contact
                </a>

                {/* Fault injection button */}
                <button
                  onClick={triggerFault}
                  disabled={faultActive}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/30 bg-red-500/5 text-sm font-mono text-red-400 hover:bg-red-500/12 hover:border-red-500/50 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <AlertTriangle className="w-4 h-4" />
                  {faultActive ? "Fault Active..." : "Inject Fault"}
                </button>
              </div>
            </motion.div>

            {/* Right: QuantumSphere */}
            <motion.div
              variants={slideInRight}
              className="flex flex-col items-center justify-center"
            >
              <div className="relative">
                {/* Outer ring */}
                <div
                  className="absolute inset-0 rounded-full border border-emerald-500/10 scale-110"
                  style={{
                    boxShadow: faultActive
                      ? "0 0 80px rgba(239,68,68,0.15), inset 0 0 80px rgba(239,68,68,0.05)"
                      : "0 0 80px rgba(16,185,129,0.08), inset 0 0 80px rgba(16,185,129,0.03)",
                  }}
                />
                <div className="w-[280px] h-[280px] sm:w-[340px] sm:h-[340px]">
                  {mounted && <QuantumSphere p99={p99Latency} faultActive={faultActive} />}
                </div>
                {/* Label */}
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-center">
                  <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase">
                    QuantumSphere — P99:{" "}
                    <span className={faultActive ? "text-red-400" : "text-amber-400"}>
                      {(p99Latency ?? 0).toFixed(0)}ms
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* ── STAT CARDS ───────────────────────────────────────────────────── */}
        <section className="mb-12">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
          >
            {statCards.map((card, i) => (
              <motion.div
                key={card.label}
                variants={scaleIn}
                className="relative rounded-xl border border-zinc-800/60 bg-zinc-900/60 backdrop-blur-sm p-4 overflow-hidden"
                style={{
                  boxShadow:
                    "0 1px 2px rgba(0,0,0,0.08), 0 8px 24px -8px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(255,255,255,0.02)",
                }}
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={accentIconMap[card.accent]}>{card.icon}</div>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${accentMap[card.accent]}`}
                  >
                    {card.delta}
                  </span>
                </div>
                <div className="text-xl font-mono font-bold text-zinc-100 leading-none mb-1">
                  {card.value}
                </div>
                <div className="text-[10px] font-mono text-zinc-600 tracking-wide uppercase">
                  {card.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── TELEMETRY GRID ───────────────────────────────────────────────── */}
        <section className="mb-12">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="mb-5 flex items-center gap-3"
          >
            <BarChart2 className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
              Live Telemetry Grid
            </span>
            <div className="flex-1 h-px bg-zinc-800/60" />
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-600">
              <Radio className="w-3 h-3 text-emerald-500 animate-pulse" />
              Streaming 1.2s interval
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {panels.map((panel) => (
              <TelemetryPanel key={panel.id} panel={panel} />
            ))}
          </motion.div>
        </section>

        {/* ── SYSTEM NODES + RECENT RUNS ───────────────────────────────────── */}
        <section className="mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* System Nodes */}
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/60 backdrop-blur-sm p-5"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.08), 0 8px 24px -8px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(255,255,255,0.02)",
              }}
            >
              <div className="flex items-center gap-2 mb-5">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                  System Nodes
                </span>
              </div>
              <div className="space-y-3">
                {SYSTEM_NODES.map((node) => (
                  <div key={node.id} className="flex items-center gap-3">
                    <div
                      className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        node.health >= 98
                          ? "bg-emerald-400"
                          : node.health >= 94
                          ? "bg-amber-400"
                          : "bg-red-400"
                      }`}
                    />
                    <span className="text-xs font-mono text-zinc-400 w-36 flex-shrink-0">
                      {node.label}
                    </span>
                    <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background:
                            node.load > 80
                              ? "#f59e0b"
                              : node.load > 60
                              ? "#10b981"
                              : "#10b981",
                          opacity: node.load > 80 ? 1 : 0.7,
                        }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${node.load}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-zinc-600 w-8 text-right">
                      {node.load}%
                    </span>
                    <span className="text-[10px] font-mono text-emerald-500 w-10 text-right">
                      {node.health}%
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Recent Test Runs */}
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/60 backdrop-blur-sm p-5"
              style={{
                boxShadow:
                  "0 1px 2px rgba(0,0,0,0.08), 0 8px 24px -8px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(255,255,255,0.02)",
              }}
            >
              <div className="flex items-center gap-2 mb-5">
                <Play className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                  Recent Test Runs
                </span>
                <div className="ml-auto text-[10px] font-mono text-zinc-600">
                  Active: <span className="text-emerald-400">{activeRunId}</span>
                </div>
              </div>
              <div className="space-y-2">
                {RECENT_RUNS.map((run) => (
                  <div
                    key={run.id}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-colors duration-200 ${
                      run.id === activeRunId
                        ? "border-emerald-500/20 bg-emerald-500/5"
                        : "border-zinc-800/40 bg-zinc-800/20 hover:border-zinc-700/60"
                    }`}
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        run.status === "passed"
                          ? "bg-emerald-400"
                          : run.status === "failed"
                          ? "bg-red-400"
                          : "bg-amber-400 animate-pulse"
                      }`}
                    />
                    <span className="text-[10px] font-mono text-zinc-600 w-16 flex-shrink-0">
                      {run.id}
                    </span>
                    <span className="text-xs font-mono text-zinc-300 flex-1 truncate">
                      {run.suite}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-600">{run.cases}tc</span>
                    <span className="text-[10px] font-mono text-zinc-500">{run.duration}</span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                        run.status === "passed"
                          ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/5"
                          : run.status === "failed"
                          ? "text-red-400 border-red-500/20 bg-red-500/5"
                          : "text-amber-400 border-amber-500/20 bg-amber-500/5"
                      }`}
                    >
                      {run.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── EXPERIENCE TIMELINE ──────────────────────────────────────────── */}
        <section className="mb-12">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="mb-5 flex items-center gap-3"
          >
            <GitBranch className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
              Engineering Experience
            </span>
            <div className="flex-1 h-px bg-zinc-800/60" />
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {[
              {
                role: "SQA Engineer",
                company: "DaticsAI",
                period: "2023 — Present",
                location: "Islamabad, Pakistan",
                highlights: [
                  "Built Playwright E2E suite covering 400+ test scenarios",
                  "Reduced regression cycle from 8h to 45min via parallel execution",
                  "Implemented chaos engineering, cutting production incidents by 62%",
                  "Designed JMeter plans sustaining 10,000 concurrent users",
                ],
                tech: ["Playwright", "Python", "JMeter", "GitHub Actions", "Docker"],
                current: true,
              },
              {
                role: "QA Engineer Intern",
                company: "TechVentures PK",
                period: "2022 — 2023",
                location: "Islamabad, Pakistan",
                highlights: [
                  "Authored 200+ test cases in TestRail for payment gateway flows",
                  "Automated 60% of regression suite using Selenium and Java",
                  "Identified 45 critical defects during UAT phase",
                ],
                tech: ["Selenium", "Java", "TestRail", "JIRA", "Postman"],
                current: false,
              },
            ].map((exp) => (
              <motion.div
                key={exp.company}
                variants={fadeInUp}
                className="relative rounded-xl border border-zinc-800/60 bg-zinc-900/60 backdrop-blur-sm p-5 overflow-hidden"
                style={{
                  boxShadow:
                    "0 1px 2px rgba(0,0,0,0.08), 0 8px 24px -8px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(255,255,255,0.02)",
                }}
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
              >
                {exp.current && (
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
                )}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-base font-semibold text-zinc-100 font-mono">
                      {exp.role}
                    </div>
                    <div className="text-sm font-mono text-emerald-400">{exp.company}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-mono text-zinc-500">{exp.period}</div>
                    <div className="text-[10px] font-mono text-zinc-600">{exp.location}</div>
                    {exp.current && (
                      <div className="mt-1 flex items-center gap-1 justify-end">
                        <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[9px] font-mono text-emerald-400">CURRENT</span>
                      </div>
                    )}
                  </div>
                </div>
                <ul className="space-y-1.5 mb-4">
                  {exp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs font-mono text-zinc-400">
                      <span className="text-emerald-500 mt-0.5 flex-shrink-0">›</span>
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-1.5">
                  {exp.tech.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 text-[10px] font-mono rounded border border-zinc-700/50 bg-zinc-800/40 text-zinc-500"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── SKILLS MATRIX ────────────────────────────────────────────────── */}
        <section className="mb-12">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="mb-5 flex items-center gap-3"
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
              Skill Matrix
            </span>
            <div className="flex-1 h-px bg-zinc-800/60" />
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {[
              { category: "Automation", color: "#10b981", skills: ["Playwright 95%", "Selenium 90%", "Cypress 85%"] },
              { category: "Performance", color: "#f59e0b", skills: ["JMeter 88%", "K6 75%", "Load Profiling 82%"] },
              { category: "API Testing", color: "#8b5cf6", skills: ["Postman 92%", "REST Assured 80%", "Contract Testing 78%"] },
              { category: "CI/CD & DevOps", color: "#06b6d4", skills: ["GitHub Actions 85%", "Jenkins 78%", "Docker 80%"] },
              { category: "Advanced QE", color: "#f43f5e", skills: ["Chaos Engineering 70%", "Mutation Testing 80%", "Property-Based 72%"] },
              { category: "Languages", color: "#a3e635", skills: ["Python 88%", "JavaScript 85%", "TypeScript 82%"] },
            ].map((group) => (
              <motion.div
                key={group.category}
                variants={scaleIn}
                className="rounded-xl border border-zinc-800/60 bg-zinc-900/60 backdrop-blur-sm p-4"
                style={{
                  boxShadow:
                    "0 1px 2px rgba(0,0,0,0.08), 0 8px 24px -8px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(255,255,255,0.02)",
                }}
                whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
              >
                <div
                  className="text-[10px] font-mono tracking-widest uppercase mb-3 pb-2 border-b border-zinc-800/60"
                  style={{ color: group.color }}
                >
                  {group.category}
                </div>
                <div className="space-y-2.5">
                  {group.skills.map((skill) => {
                    const parts = skill.split(" ");
                    const pct = parseInt(parts[parts.length - 1] ?? "0", 10);
                    const name = parts.slice(0, -1).join(" ");
                    return (
                      <div key={skill}>
                        <div className="flex justify-between mb-1">
                          <span className="text-xs font-mono text-zinc-400">{name}</span>
                          <span className="text-[10px] font-mono text-zinc-600">{pct}%</span>
                        </div>
                        <div className="h-1 rounded-full bg-zinc-800 overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: group.color, opacity: 0.75 }}
                            initial={{ width: 0 }}
                            whileInView={{ width: `${pct}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── CTA FOOTER ───────────────────────────────────────────────────── */}
        <motion.section
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="relative rounded-2xl border border-emerald-500/15 bg-zinc-900/60 backdrop-blur-sm p-10 text-center overflow-hidden"
          style={{
            boxShadow:
              "0 1px 2px rgba(0,0,0,0.08), 0 16px 48px -16px rgba(0,0,0,0.28), inset 0 0 0 1px rgba(255,255,255,0.02)",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
          <div className="relative z-10">
            <div className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase mb-3">
              Open to Opportunities
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-100 mb-3 text-balance">
              Ready to engineer quality at scale?
            </h2>
            <p className="text-zinc-400 font-mono text-sm max-w-md mx-auto mb-6 leading-relaxed">
              Available for senior SQA roles, consulting engagements, and quality engineering
              architecture projects. Let us build something reliable together.
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <a
                href={`mailto:${CANDIDATE_EMAIL}`}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-500 text-black text-sm font-mono font-semibold hover:bg-emerald-400 transition-all duration-200 shadow-[0_0_24px_rgba(16,185,129,0.25)]"
              >
                <Mail className="w-4 h-4" />
                Get in Touch
              </a>
              <a
                href={CANDIDATE_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg border border-zinc-700/60 bg-zinc-800/40 text-sm font-mono text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-400 transition-all duration-200"
              >
                <Linkedin className="w-4 h-4" />
                LinkedIn Profile
              </a>
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  );
}