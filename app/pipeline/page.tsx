"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, XCircle, Clock, Zap, Shield, Terminal, Cpu, Wifi, Play, RotateCcw, ChevronRight, AlertCircle, Layers, GitBranch, Lock, Bug, Radio, FlaskConical, TrendingUp, TrendingDown } from 'lucide-react';
import { fadeInUp, staggerContainer, scaleIn, fadeIn, slideInLeft, slideInRight } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Types ───────────────────────────────────────────────────────────────────

type StageStatus = "idle" | "running" | "passed" | "failed" | "skipped";

interface PipelineStage {
  id: string;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  duration: number; // ms
  status: StageStatus;
  elapsed: number;
  metrics: { label: string; value: string }[];
}

interface FaultEvent {
  id: string;
  timestamp: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  impact: string;
}

interface ChaosParams {
  packetLoss: number;
  jitter: number;
  cpuStarvation: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const INITIAL_STAGES: PipelineStage[] = [
  {
    id: "lint",
    label: "Lint & Format",
    sublabel: "ESLint + Prettier",
    icon: <Layers className="w-4 h-4" />,
    duration: 1800,
    status: "idle",
    elapsed: 0,
    metrics: [
      { label: "Rules", value: "247" },
      { label: "Files", value: "183" },
    ],
  },
  {
    id: "unit",
    label: "Unit Tests",
    sublabel: "Jest + Coverage",
    icon: <FlaskConical className="w-4 h-4" />,
    duration: 3200,
    status: "idle",
    elapsed: 0,
    metrics: [
      { label: "Suites", value: "64" },
      { label: "Coverage", value: "97.2%" },
    ],
  },
  {
    id: "mutation",
    label: "Mutation Score",
    sublabel: "Stryker JS",
    icon: <Bug className="w-4 h-4" />,
    duration: 4800,
    status: "idle",
    elapsed: 0,
    metrics: [
      { label: "Mutants", value: "1,204" },
      { label: "Score", value: "89.4%" },
    ],
  },
  {
    id: "api",
    label: "API Integration",
    sublabel: "Postman + REST Assured",
    icon: <Radio className="w-4 h-4" />,
    duration: 3600,
    status: "idle",
    elapsed: 0,
    metrics: [
      { label: "Endpoints", value: "142" },
      { label: "Contracts", value: "38" },
    ],
  },
  {
    id: "e2e",
    label: "E2E Playwright",
    sublabel: "Chromium + Firefox + WebKit",
    icon: <GitBranch className="w-4 h-4" />,
    duration: 6400,
    status: "idle",
    elapsed: 0,
    metrics: [
      { label: "Scenarios", value: "412" },
      { label: "Browsers", value: "3" },
    ],
  },
  {
    id: "security",
    label: "Security Analysis",
    sublabel: "OWASP ZAP + Snyk",
    icon: <Lock className="w-4 h-4" />,
    duration: 4200,
    status: "idle",
    elapsed: 0,
    metrics: [
      { label: "Vectors", value: "89" },
      { label: "CVEs", value: "0 critical" },
    ],
  },
];

const FAULT_TEMPLATES = [
  {
    type: "NETWORK_PARTITION",
    severity: "critical" as const,
    message: "Network partition injected between API gateway and service mesh",
    impact: "P99 latency spike +340ms, 12% request timeout rate",
  },
  {
    type: "CPU_THROTTLE",
    severity: "high" as const,
    message: "CPU starvation applied to test runner pods",
    impact: "Test execution slowdown 3.2x, OOM risk elevated",
  },
  {
    type: "PACKET_LOSS",
    severity: "medium" as const,
    message: "Packet loss injected on internal service communication",
    impact: "Retry storm detected, circuit breaker triggered",
  },
  {
    type: "JITTER_SPIKE",
    severity: "medium" as const,
    message: "High jitter introduced on database connection pool",
    impact: "Query timeout rate 8.4%, connection pool exhaustion",
  },
  {
    type: "MEMORY_PRESSURE",
    severity: "high" as const,
    message: "Memory pressure fault injected into worker nodes",
    impact: "GC pause 420ms, heap fragmentation 34%",
  },
  {
    type: "DNS_CHAOS",
    severity: "high" as const,
    message: "DNS resolution failures injected for external dependencies",
    impact: "Service discovery degraded, fallback DNS activated",
  },
  {
    type: "DISK_IO_SATURATION",
    severity: "medium" as const,
    message: "Disk I/O saturation on log aggregation nodes",
    impact: "Log pipeline backpressure, 2.1s write latency",
  },
];

const SEVERITY_COLORS: Record<string, string> = {
  low: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  medium: "text-amber-400 bg-amber-400/10 border-amber-400/30",
  high: "text-orange-400 bg-orange-400/10 border-orange-400/30",
  critical: "text-red-400 bg-red-400/10 border-red-400/30",
};

const LOG_TEMPLATES = [
  (ts: string, chaos: ChaosParams) =>
    `[${ts}] INFO  pipeline.orchestrator — Stage transition initiated, chaos_level=${Math.round((chaos.packetLoss + chaos.cpuStarvation) / 2)}%`,
  (ts: string, chaos: ChaosParams) =>
    `[${ts}] WARN  network.monitor — Packet loss detected: ${chaos.packetLoss.toFixed(1)}%, jitter: ${chaos.jitter.toFixed(0)}ms`,
  (ts: string, chaos: ChaosParams) =>
    `[${ts}] ERROR chaos.engine — CPU starvation active: ${chaos.cpuStarvation.toFixed(1)}% utilization`,
  (ts: string) =>
    `[${ts}] INFO  playwright.runner — Executing test suite: veridat_e2e_regression`,
  (ts: string) =>
    `[${ts}] PASS  api.contract — POST /api/v2/marketplace/search → 200 OK (42ms)`,
  (ts: string) =>
    `[${ts}] INFO  security.scanner — OWASP ZAP active scan: 0 critical, 2 medium findings`,
  (ts: string) =>
    `[${ts}] WARN  mutation.runner — Stryker timeout on ArithmeticOperator mutant #847`,
  (ts: string) =>
    `[${ts}] INFO  jest.coverage — Branch coverage: 97.2%, Statement: 98.1%`,
  (ts: string) =>
    `[${ts}] PASS  e2e.playwright — test_veridat_auth_flow completed in 1.24s`,
  (ts: string) =>
    `[${ts}] INFO  pipeline.gate — Quality gate evaluation: PASS (all thresholds met)`,
];

// ─── Utility ─────────────────────────────────────────────────────────────────

function formatMs(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function getTimestamp(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(now.getMilliseconds()).padStart(3, "0")}`;
}

function computeHealth(chaos: ChaosParams): number {
  const base = 100;
  const packetPenalty = chaos.packetLoss * 0.4;
  const jitterPenalty = (chaos.jitter / 500) * 20;
  const cpuPenalty = chaos.cpuStarvation * 0.35;
  return Math.max(0, Math.min(100, base - packetPenalty - jitterPenalty - cpuPenalty));
}

// ─── Health Gauge SVG ─────────────────────────────────────────────────────────

function HealthGauge({ health }: { health: number }) {
  const radius = 54;
  const stroke = 8;
  const circumference = 2 * Math.PI * radius;
  const arc = circumference * 0.75; // 270° arc
  const offset = arc - (health / 100) * arc;

  const color =
    health > 90 ? "#10b981" : health > 70 ? "#f59e0b" : "#ef4444";
  const label =
    health > 90 ? "NOMINAL" : health > 70 ? "DEGRADED" : "CRITICAL";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-36 h-36">
        <svg
          viewBox="0 0 128 128"
          className="w-full h-full -rotate-[135deg]"
        >
          {/* Track */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#27272a"
            strokeWidth={stroke}
            strokeDasharray={`${arc} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Progress */}
          <motion.circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={`${arc} ${circumference}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            animate={{ strokeDashoffset: offset, stroke: color }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-2xl font-mono font-bold"
            style={{ color }}
          >
            {Math.round(health)}
          </span>
          <span className="text-[10px] font-mono text-zinc-500">/ 100</span>
        </div>
      </div>
      <div
        className="text-xs font-mono font-semibold tracking-widest px-3 py-1 rounded-full border"
        style={{
          color,
          borderColor: color + "40",
          backgroundColor: color + "15",
        }}
      >
        {label}
      </div>
    </div>
  );
}

// ─── Stage Card ───────────────────────────────────────────────────────────────

function StageCard({
  stage,
  index,
  chaosLevel,
  isActive,
}: {
  stage: PipelineStage;
  index: number;
  chaosLevel: number;
  isActive: boolean;
}) {
  const statusConfig = {
    idle: {
      border: "border-zinc-700/50",
      bg: "bg-zinc-900/40",
      icon: <Clock className="w-4 h-4 text-zinc-500" />,
      label: "IDLE",
      labelColor: "text-zinc-500",
      glow: "",
    },
    running: {
      border: "border-amber-500/60",
      bg: "bg-amber-500/5",
      icon: <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}><Activity className="w-4 h-4 text-amber-400" /></motion.div>,
      label: "RUNNING",
      labelColor: "text-amber-400",
      glow: "shadow-[0_0_20px_rgba(245,158,11,0.15)]",
    },
    passed: {
      border: "border-emerald-500/50",
      bg: "bg-emerald-500/5",
      icon: <CheckCircle className="w-4 h-4 text-emerald-400" />,
      label: "PASSED",
      labelColor: "text-emerald-400",
      glow: "shadow-[0_0_16px_rgba(16,185,129,0.12)]",
    },
    failed: {
      border: "border-red-500/60",
      bg: "bg-red-500/8",
      icon: <XCircle className="w-4 h-4 text-red-400" />,
      label: "FAILED",
      labelColor: "text-red-400",
      glow: "shadow-[0_0_20px_rgba(239,68,68,0.18)]",
    },
    skipped: {
      border: "border-zinc-600/40",
      bg: "bg-zinc-800/20",
      icon: <AlertCircle className="w-4 h-4 text-zinc-600" />,
      label: "SKIPPED",
      labelColor: "text-zinc-600",
      glow: "",
    },
  };

  const cfg = statusConfig[stage.status];
  const chaosOverlay = Math.min(chaosLevel / 100, 0.18);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className={`relative flex-shrink-0 w-44 rounded-xl border ${cfg.border} ${cfg.bg} ${cfg.glow} p-4 flex flex-col gap-3 transition-all duration-500`}
      style={{
        boxShadow:
          stage.status === "failed"
            ? `0 0 24px rgba(239,68,68,${0.1 + chaosOverlay})`
            : undefined,
      }}
    >
      {/* Chaos tint overlay */}
      {chaosLevel > 20 && (
        <div
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            backgroundColor: `rgba(239,68,68,${chaosOverlay * 0.6})`,
          }}
        />
      )}

      {/* Running pulse ring */}
      {stage.status === "running" && (
        <motion.div
          className="absolute inset-0 rounded-xl border border-amber-400/40"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={`p-1.5 rounded-lg ${
              stage.status === "running"
                ? "bg-amber-500/15"
                : stage.status === "passed"
                ? "bg-emerald-500/15"
                : stage.status === "failed"
                ? "bg-red-500/15"
                : "bg-zinc-800/60"
            }`}
          >
            <span
              className={`${
                stage.status === "running"
                  ? "text-amber-400"
                  : stage.status === "passed"
                  ? "text-emerald-400"
                  : stage.status === "failed"
                  ? "text-red-400"
                  : "text-zinc-500"
              }`}
            >
              {stage.icon}
            </span>
          </div>
        </div>
        <div className={`text-[9px] font-mono font-bold tracking-widest ${cfg.labelColor} flex items-center gap-1`}>
          {cfg.icon}
          {cfg.label}
        </div>
      </div>

      {/* Stage name */}
      <div>
        <div className="text-xs font-mono font-semibold text-white leading-tight">
          {stage.label}
        </div>
        <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
          {stage.sublabel}
        </div>
      </div>

      {/* Progress bar for running */}
      {stage.status === "running" && (
        <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-amber-400 rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${Math.min((stage.elapsed / stage.duration) * 100, 95)}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}

      {/* Duration */}
      {stage.status === "passed" && (
        <div className="flex items-center gap-1 text-[10px] font-mono text-emerald-400/70">
          <Clock className="w-3 h-3" />
          {formatMs(stage.duration)}
        </div>
      )}
      {stage.status === "failed" && (
        <div className="flex items-center gap-1 text-[10px] font-mono text-red-400/70">
          <XCircle className="w-3 h-3" />
          Failed at {formatMs(stage.elapsed)}
        </div>
      )}

      {/* Metrics */}
      <div className="flex flex-col gap-1 mt-auto">
        {stage.metrics.map((m) => (
          <div key={m.label} className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500">{m.label}</span>
            <span className="text-[10px] font-mono text-zinc-300 font-medium">{m.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Connector Arrow ──────────────────────────────────────────────────────────

function ConnectorArrow({ active, passed }: { active: boolean; passed: boolean }) {
  return (
    <div className="flex-shrink-0 flex items-center justify-center w-8 relative">
      <div
        className={`h-px w-full transition-colors duration-500 ${
          passed ? "bg-emerald-500/60" : active ? "bg-amber-400/60" : "bg-zinc-700/40"
        }`}
      />
      {active && (
        <motion.div
          className="absolute w-2 h-2 rounded-full bg-amber-400"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          style={{ left: "0%" }}
        />
      )}
      <ChevronRight
        className={`absolute right-0 w-3 h-3 transition-colors duration-500 ${
          passed ? "text-emerald-500/60" : active ? "text-amber-400/60" : "text-zinc-700/40"
        }`}
      />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PipelinePage() {
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStageIdx, setCurrentStageIdx] = useState(-1);
  const [faultEvents, setFaultEvents] = useState<FaultEvent[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [chaos, setChaos] = useState<ChaosParams>({
    packetLoss: 0,
    jitter: 0,
    cpuStarvation: 0,
  });
  const [health, setHealth] = useState(100);
  const logRef = useRef<HTMLDivElement>(null);
  const runRef = useRef(false);
  const stageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Recompute health whenever chaos changes
  useEffect(() => {
    setHealth(computeHealth(chaos));
  }, [chaos]);

  // Auto-scroll logs
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  // Streaming log ticker
  useEffect(() => {
    const interval = setInterval(() => {
      const ts = getTimestamp();
      const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
      const line = template(ts, chaos);
      setLogs((prev) => [...prev.slice(-120), line]);
    }, 1400);
    return () => clearInterval(interval);
  }, [chaos]);

  const addLog = useCallback((msg: string) => {
    setLogs((prev) => [...prev.slice(-120), `[${getTimestamp()}] ${msg}`]);
  }, []);

  const resetPipeline = useCallback(() => {
    if (stageTimerRef.current) clearTimeout(stageTimerRef.current);
    if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    runRef.current = false;
    setIsRunning(false);
    setCurrentStageIdx(-1);
    setStages(INITIAL_STAGES.map((s) => ({ ...s, status: "idle", elapsed: 0 })));
    addLog("INFO  pipeline.orchestrator — Pipeline reset to initial state");
  }, [addLog]);

  const runStage = useCallback(
    (stageIndex: number, stageList: PipelineStage[]) => {
      if (!runRef.current || stageIndex >= stageList.length) {
        setIsRunning(false);
        runRef.current = false;
        if (stageIndex >= stageList.length) {
          addLog("INFO  pipeline.orchestrator — ✅ All stages complete. Quality gate: PASSED");
        }
        return;
      }

      const stage = stageList[stageIndex];
      setCurrentStageIdx(stageIndex);

      // Mark as running
      setStages((prev) =>
        prev.map((s, i) =>
          i === stageIndex ? { ...s, status: "running", elapsed: 0 } : s
        )
      );
      addLog(`INFO  pipeline.stage — Starting: ${stage.label} (${stage.sublabel})`);

      // Elapsed ticker
      const startTime = Date.now();
      elapsedTimerRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        setStages((prev) =>
          prev.map((s, i) =>
            i === stageIndex ? { ...s, elapsed } : s
          )
        );
      }, 100);

      // Determine if this stage fails (chaos increases failure chance)
      const chaosLevel = (chaos.packetLoss + chaos.cpuStarvation) / 2;
      const failChance = chaosLevel > 50 ? 0.35 : chaosLevel > 25 ? 0.15 : 0.05;
      const willFail = Math.random() < failChance;

      stageTimerRef.current = setTimeout(() => {
        if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
        if (!runRef.current) return;

        if (willFail) {
          setStages((prev) =>
            prev.map((s, i) =>
              i === stageIndex ? { ...s, status: "failed", elapsed: stage.duration } : s
            )
          );
          addLog(`ERROR pipeline.stage — ❌ FAILED: ${stage.label} — chaos interference detected`);
          runRef.current = false;
          setIsRunning(false);
          setCurrentStageIdx(-1);
        } else {
          setStages((prev) => {
            const updated = prev.map((s, i) =>
              i === stageIndex ? { ...s, status: "passed", elapsed: stage.duration } : s
            );
            addLog(`INFO  pipeline.stage — ✅ PASSED: ${stage.label} in ${formatMs(stage.duration)}`);
            // Schedule next stage
            stageTimerRef.current = setTimeout(() => {
              runStage(stageIndex + 1, updated);
            }, 300);
            return updated;
          });
        }
      }, stage.duration);
    },
    [chaos, addLog]
  );

  const startPipeline = useCallback(() => {
    if (isRunning) return;
    resetPipeline();
    setTimeout(() => {
      runRef.current = true;
      setIsRunning(true);
      addLog("INFO  pipeline.orchestrator — 🚀 Pipeline execution started");
      const fresh = INITIAL_STAGES.map((s) => ({ ...s, status: "idle" as StageStatus, elapsed: 0 }));
      setStages(fresh);
      runStage(0, fresh);
    }, 100);
  }, [isRunning, resetPipeline, runStage, addLog]);

  const triggerChaosEvent = useCallback(() => {
    const template = FAULT_TEMPLATES[Math.floor(Math.random() * FAULT_TEMPLATES.length)];
    const event: FaultEvent = {
      id: `fault-${Date.now()}`,
      timestamp: getTimestamp(),
      ...template,
    };
    setFaultEvents((prev) => [event, ...prev].slice(0, 8));
    addLog(`CHAOS chaos.engine — Fault injected: ${template.type} [${template.severity.toUpperCase()}]`);
    // Spike chaos params slightly
    setChaos((prev) => ({
      packetLoss: Math.min(100, prev.packetLoss + Math.random() * 15),
      jitter: Math.min(500, prev.jitter + Math.random() * 80),
      cpuStarvation: Math.min(100, prev.cpuStarvation + Math.random() * 12),
    }));
  }, [addLog]);

  const resetChaos = useCallback(() => {
    setChaos({ packetLoss: 0, jitter: 0, cpuStarvation: 0 });
    setFaultEvents([]);
    addLog("INFO  chaos.engine — All chaos parameters reset to baseline");
  }, [addLog]);

  // Derived metrics
  const passedCount = stages.filter((s) => s.status === "passed").length;
  const failedCount = stages.filter((s) => s.status === "failed").length;
  const totalDuration = stages
    .filter((s) => s.status === "passed")
    .reduce((acc, s) => acc + s.duration, 0);
  const passRate = stages.some((s) => s.status !== "idle")
    ? Math.round((passedCount / Math.max(passedCount + failedCount, 1)) * 100)
    : 100;
  const chaosLevel = (chaos.packetLoss + chaos.cpuStarvation) / 2;
  const qualityGate =
    failedCount === 0 && passedCount === stages.length
      ? "PASSED"
      : failedCount > 0
      ? "FAILED"
      : "PENDING";

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        {/* ── SECTION 1: Page Header ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mb-12"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Pipeline Gate
              </span>
            </div>
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono font-semibold ${
                health > 90
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : health > 70
                  ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                  : "bg-red-500/10 border-red-500/20 text-red-400"
              }`}
            >
              <Activity className="w-3 h-3" />
              System Health: {Math.round(health)}%
            </div>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl font-bold font-mono tracking-tight text-white mb-3"
          >
            Chaos Engineering
            <span className="text-emerald-400"> & Pipeline Gate</span>
          </motion.h1>
          <motion.p variants={fadeInUp} className="text-zinc-400 font-mono text-sm max-w-2xl">
            Real-time DevOps quality gate simulation with fault injection, chaos controls, and
            sequential pipeline execution. Sliders degrade system health and increase stage failure
            probability.
          </motion.p>
        </motion.div>

        {/* ── SECTION 2: Conveyor Pipeline ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="mb-10"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <GitBranch className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-mono font-semibold text-white">CI/CD Pipeline</h2>
              {isRunning && (
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  <span className="text-[10px] font-mono text-amber-400">EXECUTING</span>
                </motion.div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={startPipeline}
                disabled={isRunning}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold hover:bg-emerald-500/25 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play className="w-3.5 h-3.5" />
                Run Pipeline
              </button>
              <button
                onClick={resetPipeline}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800/60 border border-zinc-700/50 text-zinc-400 text-xs font-mono hover:bg-zinc-700/60 transition-all duration-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Horizontal scrollable pipeline */}
          <div className="overflow-x-auto pb-4">
            <div className="flex items-center gap-0 min-w-max px-2">
              {stages.map((stage, idx) => (
                <div key={stage.id} className="flex items-center">
                  <StageCard
                    stage={stage}
                    index={idx}
                    chaosLevel={chaosLevel}
                    isActive={currentStageIdx === idx}
                  />
                  {idx < stages.length - 1 && (
                    <ConnectorArrow
                      active={currentStageIdx === idx}
                      passed={stage.status === "passed"}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Failed stage retry banner */}
          <AnimatePresence>
            {stages.some((s) => s.status === "failed") && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 flex items-center justify-between px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/30"
              >
                <div className="flex items-center gap-3">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span className="text-sm font-mono text-red-300">
                    Pipeline halted — stage{" "}
                    <span className="font-bold">
                      {stages.find((s) => s.status === "failed")?.label}
                    </span>{" "}
                    failed due to chaos interference
                  </span>
                </div>
                <button
                  onClick={startPipeline}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-mono hover:bg-red-500/25 transition-all"
                >
                  <RotateCcw className="w-3 h-3" />
                  Retry
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── SECTIONS 3 & 4: Chaos Panel + Fault Log ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Chaos Control Panel */}
          <motion.div
            variants={slideInLeft}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-zinc-700/50 bg-zinc-900/40 backdrop-blur-sm p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                <Zap className="w-4 h-4 text-red-400" />
              </div>
              <div>
                <h2 className="text-sm font-mono font-semibold text-white">Chaos Control Panel</h2>
                <p className="text-[10px] font-mono text-zinc-500">Fault injection & system degradation</p>
              </div>
            </div>

            {/* Health Gauge */}
            <div className="flex justify-center mb-6">
              <HealthGauge health={health} />
            </div>

            {/* Sliders */}
            <div className="space-y-5">
              {/* Packet Loss */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-xs font-mono text-zinc-300">Network Packet Loss</span>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold ${
                      chaos.packetLoss > 50
                        ? "text-red-400"
                        : chaos.packetLoss > 20
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {chaos.packetLoss.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={chaos.packetLoss}
                  onChange={(e) =>
                    setChaos((prev) => ({ ...prev, packetLoss: parseFloat(e.target.value) }))
                  }
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #06b6d4 0%, #06b6d4 ${chaos.packetLoss}%, #27272a ${chaos.packetLoss}%, #27272a 100%)`,
                  }}
                />
                <div className="flex justify-between text-[9px] font-mono text-zinc-600 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>

              {/* Jitter */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Radio className="w-3.5 h-3.5 text-violet-400" />
                    <span className="text-xs font-mono text-zinc-300">Network Jitter</span>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold ${
                      chaos.jitter > 250
                        ? "text-red-400"
                        : chaos.jitter > 100
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {Math.round(chaos.jitter)}ms
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500}
                  step={1}
                  value={chaos.jitter}
                  onChange={(e) =>
                    setChaos((prev) => ({ ...prev, jitter: parseFloat(e.target.value) }))
                  }
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${(chaos.jitter / 500) * 100}%, #27272a ${(chaos.jitter / 500) * 100}%, #27272a 100%)`,
                  }}
                />
                <div className="flex justify-between text-[9px] font-mono text-zinc-600 mt-1">
                  <span>0ms</span>
                  <span>250ms</span>
                  <span>500ms</span>
                </div>
              </div>

              {/* CPU Starvation */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-mono text-zinc-300">CPU Starvation</span>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold ${
                      chaos.cpuStarvation > 60
                        ? "text-red-400"
                        : chaos.cpuStarvation > 30
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {chaos.cpuStarvation.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={chaos.cpuStarvation}
                  onChange={(e) =>
                    setChaos((prev) => ({ ...prev, cpuStarvation: parseFloat(e.target.value) }))
                  }
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #f59e0b 0%, #f59e0b ${chaos.cpuStarvation}%, #27272a ${chaos.cpuStarvation}%, #27272a 100%)`,
                  }}
                />
                <div className="flex justify-between text-[9px] font-mono text-zinc-600 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={triggerChaosEvent}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-mono font-semibold hover:bg-red-500/25 transition-all duration-200"
              >
                <Zap className="w-3.5 h-3.5" />
                Trigger Chaos Event
              </button>
              <button
                onClick={resetChaos}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-zinc-400 text-xs font-mono hover:bg-zinc-700/60 transition-all duration-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All
              </button>
            </div>

            {/* Fault Event Log */}
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[10px] font-mono text-zinc-400 tracking-widest uppercase">
                  Recent Fault Events
                </span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                <AnimatePresence>
                  {faultEvents.length === 0 ? (
                    <div className="text-[10px] font-mono text-zinc-600 text-center py-4">
                      No fault events — system nominal
                    </div>
                  ) : (
                    faultEvents.slice(0, 5).map((evt) => (
                      <motion.div
                        key={evt.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        className="p-2.5 rounded-lg bg-zinc-800/50 border border-zinc-700/40"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[9px] font-mono text-zinc-500">{evt.timestamp}</span>
                          <span
                            className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                              SEVERITY_COLORS[evt.severity]
                            }`}
                          >
                            {evt.severity.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-300 font-medium">
                          {evt.type}
                        </div>
                        <div className="text-[9px] font-mono text-zinc-500 mt-0.5">
                          {evt.impact}
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Fault Event Log Terminal */}
          <motion.div
            variants={slideInRight}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-zinc-700/50 bg-zinc-900/40 backdrop-blur-sm p-6 flex flex-col"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <Terminal className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-sm font-mono font-semibold text-white">Pipeline Log Stream</h2>
                <p className="text-[10px] font-mono text-zinc-500">Real-time chaos & pipeline events</p>
              </div>
              <div className="ml-auto flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[9px] font-mono text-zinc-500">LIVE</span>
              </div>
            </div>

            {/* Terminal window chrome */}
            <div className="flex items-center gap-1.5 mb-3">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
              <span className="ml-2 text-[9px] font-mono text-zinc-600">pipeline.log — tail -f</span>
            </div>

            <div
              ref={logRef}
              className="flex-1 overflow-y-auto font-mono text-[10px] leading-relaxed space-y-0.5 min-h-[320px] max-h-[420px]"
            >
              {logs.map((line, i) => {
                const isError = line.includes("ERROR") || line.includes("FAIL");
                const isWarn = line.includes("WARN");
                const isChaos = line.includes("CHAOS") || line.includes("chaos");
                const isPass = line.includes("PASS") || line.includes("✅");
                return (
                  <div
                    key={i}
                    className={`${
                      isError
                        ? "text-red-400"
                        : isWarn
                        ? "text-amber-400"
                        : isChaos
                        ? "text-violet-400"
                        : isPass
                        ? "text-emerald-400"
                        : "text-zinc-400"
                    }`}
                  >
                    {line}
                  </div>
                );
              })}
              {logs.length === 0 && (
                <div className="text-zinc-600">Waiting for pipeline events...</div>
              )}
            </div>
          </motion.div>
        </div>

        {/* ── SECTION 5: Pipeline Metrics ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {[
            {
              label: "Pass Rate",
              value: `${passRate}%`,
              icon: <CheckCircle className="w-4 h-4" />,
              color: passRate >= 80 ? "emerald" : passRate >= 60 ? "amber" : "red",
              sub: `${passedCount}/${stages.length} stages`,
            },
            {
              label: "Total Stages",
              value: `${stages.length}`,
              icon: <Layers className="w-4 h-4" />,
              color: "cyan",
              sub: "in pipeline",
            },
            {
              label: "Avg Duration",
              value:
                passedCount > 0
                  ? formatMs(Math.round(totalDuration / passedCount))
                  : "—",
              icon: <Clock className="w-4 h-4" />,
              color: "violet",
              sub: "per stage",
            },
            {
              label: "Quality Gate",
              value: qualityGate,
              icon:
                qualityGate === "PASSED" ? (
                  <Shield className="w-4 h-4" />
                ) : qualityGate === "FAILED" ? (
                  <XCircle className="w-4 h-4" />
                ) : (
                  <Clock className="w-4 h-4" />
                ),
              color:
                qualityGate === "PASSED"
                  ? "emerald"
                  : qualityGate === "FAILED"
                  ? "red"
                  : "zinc",
              sub: "overall status",
            },
          ].map((card) => (
            <motion.div
              key={card.label}
              variants={scaleIn}
              className={`rounded-xl border p-5 ${
                card.color === "emerald"
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : card.color === "cyan"
                  ? "border-cyan-500/30 bg-cyan-500/5"
                  : card.color === "violet"
                  ? "border-violet-500/30 bg-violet-500/5"
                  : card.color === "amber"
                  ? "border-amber-500/30 bg-amber-500/5"
                  : card.color === "red"
                  ? "border-red-500/30 bg-red-500/5"
                  : "border-zinc-700/40 bg-zinc-800/20"
              }`}
            >
              <div
                className={`flex items-center gap-2 mb-3 ${
                  card.color === "emerald"
                    ? "text-emerald-400"
                    : card.color === "cyan"
                    ? "text-cyan-400"
                    : card.color === "violet"
                    ? "text-violet-400"
                    : card.color === "amber"
                    ? "text-amber-400"
                    : card.color === "red"
                    ? "text-red-400"
                    : "text-zinc-400"
                }`}
              >
                {card.icon}
                <span className="text-[10px] font-mono tracking-widest uppercase text-zinc-500">
                  {card.label}
                </span>
              </div>
              <div
                className={`text-2xl font-mono font-bold mb-1 ${
                  card.color === "emerald"
                    ? "text-emerald-400"
                    : card.color === "cyan"
                    ? "text-cyan-400"
                    : card.color === "violet"
                    ? "text-violet-400"
                    : card.color === "amber"
                    ? "text-amber-400"
                    : card.color === "red"
                    ? "text-red-400"
                    : "text-zinc-300"
                }`}
              >
                {card.value}
              </div>
              <div className="text-[10px] font-mono text-zinc-500">{card.sub}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
