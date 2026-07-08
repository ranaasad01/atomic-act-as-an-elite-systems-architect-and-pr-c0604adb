"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { AlertTriangle, CheckCircle, XCircle, Clock, Zap, Shield, Activity, Terminal, Play, Square, RotateCcw, ChevronRight, Cpu, Database, Network, Server, GitBranch, Lock, Unlock, AlertCircle, TrendingUp, TrendingDown, Eye, Settings, Layers } from 'lucide-react';
import { fadeInUp, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_ROLE, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Types ────────────────────────────────────────────────────────────────────

type StageStatus = "idle" | "running" | "passed" | "failed" | "skipped";
type FaultType = "network-latency" | "cpu-spike" | "memory-leak" | "db-timeout" | "pod-kill" | "disk-io";
type SeverityLevel = "low" | "medium" | "high" | "critical";

interface PipelineStage {
  id: string;
  name: string;
  icon: React.ReactNode;
  status: StageStatus;
  duration: number | null;
  tests: number;
  passed: number;
  failed: number;
  coverage: number;
  gate: "auto" | "manual";
}

interface ChaosEvent {
  id: string;
  type: FaultType;
  severity: SeverityLevel;
  target: string;
  timestamp: string;
  status: "active" | "resolved" | "injecting";
  impact: string;
  duration: number;
}

interface LogEntry {
  id: string;
  time: string;
  level: "INFO" | "WARN" | "ERROR" | "DEBUG" | "CHAOS";
  message: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const INITIAL_STAGES: PipelineStage[] = [
  {
    id: "lint",
    name: "Static Analysis",
    icon: <Eye className="w-4 h-4" />,
    status: "passed",
    duration: 42,
    tests: 0,
    passed: 0,
    failed: 0,
    coverage: 0,
    gate: "auto",
  },
  {
    id: "unit",
    name: "Unit Tests",
    icon: <Cpu className="w-4 h-4" />,
    status: "passed",
    duration: 118,
    tests: 847,
    passed: 843,
    failed: 4,
    coverage: 94.2,
    gate: "auto",
  },
  {
    id: "integration",
    name: "Integration Tests",
    icon: <Network className="w-4 h-4" />,
    status: "running",
    duration: null,
    tests: 312,
    passed: 198,
    failed: 2,
    coverage: 88.7,
    gate: "auto",
  },
  {
    id: "e2e",
    name: "E2E Suite",
    icon: <Layers className="w-4 h-4" />,
    status: "idle",
    duration: null,
    tests: 156,
    passed: 0,
    failed: 0,
    coverage: 0,
    gate: "auto",
  },
  {
    id: "performance",
    name: "Perf Benchmarks",
    icon: <TrendingUp className="w-4 h-4" />,
    status: "idle",
    duration: null,
    tests: 24,
    passed: 0,
    failed: 0,
    coverage: 0,
    gate: "manual",
  },
  {
    id: "chaos",
    name: "Chaos Validation",
    icon: <Zap className="w-4 h-4" />,
    status: "idle",
    duration: null,
    tests: 18,
    passed: 0,
    failed: 0,
    coverage: 0,
    gate: "manual",
  },
  {
    id: "security",
    name: "Security Scan",
    icon: <Shield className="w-4 h-4" />,
    status: "idle",
    duration: null,
    tests: 0,
    passed: 0,
    failed: 0,
    coverage: 0,
    gate: "auto",
  },
  {
    id: "deploy",
    name: "Deploy Gate",
    icon: <Server className="w-4 h-4" />,
    status: "idle",
    duration: null,
    tests: 0,
    passed: 0,
    failed: 0,
    coverage: 0,
    gate: "manual",
  },
];

const FAULT_CATALOG: { type: FaultType; label: string; description: string; severity: SeverityLevel; icon: React.ReactNode }[] = [
  {
    type: "network-latency",
    label: "Network Latency Spike",
    description: "Inject 500ms–2s artificial latency into service mesh",
    severity: "medium",
    icon: <Network className="w-4 h-4" />,
  },
  {
    type: "cpu-spike",
    label: "CPU Saturation",
    description: "Saturate CPU to 95% on target pod for 30s",
    severity: "high",
    icon: <Cpu className="w-4 h-4" />,
  },
  {
    type: "memory-leak",
    label: "Memory Pressure",
    description: "Simulate gradual memory leak at 50MB/s rate",
    severity: "high",
    icon: <Activity className="w-4 h-4" />,
  },
  {
    type: "db-timeout",
    label: "DB Connection Timeout",
    description: "Force database connection pool exhaustion",
    severity: "critical",
    icon: <Database className="w-4 h-4" />,
  },
  {
    type: "pod-kill",
    label: "Pod Termination",
    description: "Randomly terminate a running pod instance",
    severity: "critical",
    icon: <XCircle className="w-4 h-4" />,
  },
  {
    type: "disk-io",
    label: "Disk I/O Throttle",
    description: "Throttle disk throughput to 10% of baseline",
    severity: "medium",
    icon: <Server className="w-4 h-4" />,
  },
];

const INITIAL_LOGS: LogEntry[] = [
  { id: "l1", time: "14:32:01", level: "INFO", message: "Pipeline run #2847 initiated by push to main" },
  { id: "l2", time: "14:32:02", level: "INFO", message: "Static analysis stage started — ESLint + Pylint" },
  { id: "l3", time: "14:32:44", level: "INFO", message: "Static analysis PASSED (42s) — 0 critical violations" },
  { id: "l4", time: "14:32:45", level: "INFO", message: "Unit test stage started — pytest parallel x8" },
  { id: "l5", time: "14:34:43", level: "WARN", message: "4 flaky tests detected in auth module — retrying" },
  { id: "l6", time: "14:34:51", level: "INFO", message: "Unit tests PASSED (118s) — 843/847 passed, 4 skipped" },
  { id: "l7", time: "14:34:52", level: "INFO", message: "Integration test stage started — Docker Compose env" },
  { id: "l8", time: "14:35:10", level: "DEBUG", message: "Waiting for postgres:5432 health check..." },
  { id: "l9", time: "14:35:14", level: "INFO", message: "All service dependencies healthy — proceeding" },
  { id: "l10", time: "14:36:22", level: "ERROR", message: "Test [TC-INT-089] FAILED: payment_gateway timeout after 5000ms" },
];

const INITIAL_CHAOS_EVENTS: ChaosEvent[] = [
  {
    id: "ce1",
    type: "network-latency",
    severity: "medium",
    target: "api-gateway-pod",
    timestamp: "14:28:00",
    status: "resolved",
    impact: "P99 latency increased to 847ms — system recovered",
    duration: 30,
  },
  {
    id: "ce2",
    type: "cpu-spike",
    severity: "high",
    target: "worker-node-03",
    timestamp: "14:15:00",
    status: "resolved",
    impact: "Auto-scaling triggered — 2 new pods spawned in 18s",
    duration: 45,
  },
];

// ─── Utility ──────────────────────────────────────────────────────────────────

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

function statusColor(status: StageStatus): string {
  switch (status) {
    case "passed": return "text-emerald-400";
    case "failed": return "text-red-400";
    case "running": return "text-amber-400";
    case "skipped": return "text-zinc-500";
    default: return "text-zinc-600";
  }
}

function statusBg(status: StageStatus): string {
  switch (status) {
    case "passed": return "bg-emerald-500/10 border-emerald-500/30";
    case "failed": return "bg-red-500/10 border-red-500/30";
    case "running": return "bg-amber-500/10 border-amber-500/30";
    case "skipped": return "bg-zinc-800/40 border-zinc-700/30";
    default: return "bg-zinc-900/40 border-zinc-800/30";
  }
}

function severityColor(severity: SeverityLevel): string {
  switch (severity) {
    case "low": return "text-blue-400 bg-blue-500/10 border-blue-500/30";
    case "medium": return "text-amber-400 bg-amber-500/10 border-amber-500/30";
    case "high": return "text-orange-400 bg-orange-500/10 border-orange-500/30";
    case "critical": return "text-red-400 bg-red-500/10 border-red-500/30";
  }
}

function logLevelColor(level: LogEntry["level"]): string {
  switch (level) {
    case "INFO": return "text-emerald-400";
    case "WARN": return "text-amber-400";
    case "ERROR": return "text-red-400";
    case "DEBUG": return "text-blue-400";
    case "CHAOS": return "text-purple-400";
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const pulseVariant: Variants = {
  hidden: { opacity: 0.5, scale: 0.95 },
  visible: {
    opacity: [0.5, 1, 0.5],
    scale: [0.95, 1, 0.95],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

function StageStatusIcon({ status }: { status: StageStatus }) {
  if (status === "passed") return <CheckCircle className="w-4 h-4 text-emerald-400" />;
  if (status === "failed") return <XCircle className="w-4 h-4 text-red-400" />;
  if (status === "running")
    return (
      <motion.div variants={pulseVariant} initial="hidden" animate="visible">
        <Activity className="w-4 h-4 text-amber-400" />
      </motion.div>
    );
  if (status === "skipped") return <ChevronRight className="w-4 h-4 text-zinc-500" />;
  return <Clock className="w-4 h-4 text-zinc-600" />;
}

// ─── Conveyor Pipeline ────────────────────────────────────────────────────────

function ConveyorPipeline({
  stages,
  onStageClick,
}: {
  stages: PipelineStage[];
  onStageClick: (id: string) => void;
}) {
  return (
    <div className="relative">
      {/* Conveyor track */}
      <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent -translate-y-1/2 pointer-events-none" />

      <div className="flex items-stretch gap-0 overflow-x-auto pb-2 scrollbar-thin">
        {stages.map((stage, idx) => (
          <div key={stage.id} className="flex items-center flex-shrink-0">
            {/* Stage card */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07, duration: 0.4, ease: "easeOut" }}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onStageClick(stage.id)}
              className={cn(
                "relative flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200 cursor-pointer min-w-[100px] text-left",
                statusBg(stage.status),
                "hover:shadow-[0_4px_20px_rgba(16,185,129,0.1)]"
              )}
            >
              {/* Gate indicator */}
              {stage.gate === "manual" && (
                <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-zinc-800 border border-zinc-600 flex items-center justify-center">
                  <Lock className="w-2 h-2 text-zinc-400" />
                </div>
              )}

              <div className={statusColor(stage.status)}>{stage.icon}</div>
              <StageStatusIcon status={stage.status} />
              <span className="text-[10px] font-mono text-zinc-400 text-center leading-tight">
                {stage.name}
              </span>
              {stage.duration !== null && (
                <span className="text-[9px] font-mono text-zinc-600">{stage.duration}s</span>
              )}
              {stage.status === "running" && (
                <motion.div
                  className="absolute bottom-0 left-0 h-0.5 bg-amber-400 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "70%" }}
                  transition={{ duration: 8, ease: "linear" }}
                />
              )}
            </motion.button>

            {/* Connector arrow */}
            {idx < stages.length - 1 && (
              <div className="flex items-center px-1 flex-shrink-0">
                <div className="w-6 h-px bg-zinc-700" />
                <div className="w-0 h-0 border-t-[3px] border-b-[3px] border-l-[5px] border-t-transparent border-b-transparent border-l-zinc-600" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Chaos Control Panel ──────────────────────────────────────────────────────

function ChaosControlPanel({
  events,
  onInject,
  isLocked,
  onToggleLock,
}: {
  events: ChaosEvent[];
  onInject: (type: FaultType, severity: SeverityLevel) => void;
  isLocked: boolean;
  onToggleLock: () => void;
}) {
  const [selectedFault, setSelectedFault] = useState<FaultType>("network-latency");
  const [selectedTarget, setSelectedTarget] = useState("api-gateway-pod");
  const [injecting, setInjecting] = useState(false);

  const targets = [
    "api-gateway-pod",
    "worker-node-03",
    "postgres-primary",
    "redis-cache",
    "auth-service",
    "payment-service",
  ];

  const selectedCatalog = FAULT_CATALOG.find((f) => f.type === selectedFault) ?? FAULT_CATALOG[0];

  const handleInject = () => {
    if (isLocked || injecting) return;
    setInjecting(true);
    onInject(selectedFault, selectedCatalog?.severity ?? "medium");
    setTimeout(() => setInjecting(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Lock toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-red-400" />
          <span className="text-sm font-mono text-zinc-300 tracking-wide">Chaos Injection Engine</span>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onToggleLock}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-200",
            isLocked
              ? "bg-zinc-800/60 border-zinc-700 text-zinc-400 hover:border-zinc-600"
              : "bg-red-500/10 border-red-500/40 text-red-400 hover:bg-red-500/20"
          )}
        >
          {isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
          {isLocked ? "LOCKED" : "ARMED"}
        </motion.button>
      </div>

      {/* Fault selector */}
      <div className="grid grid-cols-2 gap-2">
        {FAULT_CATALOG.map((fault) => (
          <motion.button
            key={fault.type}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedFault(fault.type)}
            className={cn(
              "flex items-start gap-2 p-2.5 rounded-lg border text-left transition-all duration-200",
              selectedFault === fault.type
                ? "bg-red-500/10 border-red-500/40"
                : "bg-zinc-900/40 border-zinc-800/40 hover:border-zinc-700"
            )}
          >
            <span className={cn("mt-0.5 flex-shrink-0", selectedFault === fault.type ? "text-red-400" : "text-zinc-500")}>
              {fault.icon}
            </span>
            <div>
              <div className={cn("text-[10px] font-mono font-semibold leading-tight", selectedFault === fault.type ? "text-red-300" : "text-zinc-400")}>
                {fault.label}
              </div>
              <div className={cn("text-[9px] font-mono mt-0.5 leading-tight", severityColor(fault.severity).split(" ")[0])}>
                {fault.severity.toUpperCase()}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Target selector */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Target</label>
        <select
          value={selectedTarget}
          onChange={(e) => setSelectedTarget(e.target.value)}
          className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-300 focus:outline-none focus:border-red-500/50 transition-colors duration-200"
        >
          {targets.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Selected fault description */}
      {selectedCatalog && (
        <div className="p-3 rounded-lg bg-zinc-900/40 border border-zinc-800/40">
          <p className="text-[10px] font-mono text-zinc-500 leading-relaxed">{selectedCatalog.description}</p>
        </div>
      )}

      {/* Inject button */}
      <motion.button
        whileHover={isLocked ? {} : { scale: 1.02 }}
        whileTap={isLocked ? {} : { scale: 0.97 }}
        onClick={handleInject}
        disabled={isLocked || injecting}
        className={cn(
          "w-full py-3 rounded-xl border font-mono text-sm font-semibold tracking-widest uppercase transition-all duration-300",
          isLocked
            ? "bg-zinc-900/40 border-zinc-800 text-zinc-600 cursor-not-allowed"
            : injecting
            ? "bg-red-500/20 border-red-500/60 text-red-300 cursor-wait"
            : "bg-red-500/10 border-red-500/40 text-red-400 hover:bg-red-500/20 hover:border-red-500/60 hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]"
        )}
      >
        {injecting ? (
          <span className="flex items-center justify-center gap-2">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              className="inline-block"
            >
              <Activity className="w-4 h-4" />
            </motion.span>
            Injecting...
          </span>
        ) : isLocked ? (
          "System Locked"
        ) : (
          "Inject Fault"
        )}
      </motion.button>

      {/* Active events */}
      <div className="space-y-2">
        <div className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Event History</div>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {events.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn(
                "p-2.5 rounded-lg border text-[10px] font-mono",
                event.status === "active"
                  ? "bg-red-500/10 border-red-500/30"
                  : event.status === "injecting"
                  ? "bg-orange-500/10 border-orange-500/30"
                  : "bg-zinc-900/40 border-zinc-800/30"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={cn("font-semibold", event.status === "active" ? "text-red-400" : event.status === "injecting" ? "text-orange-400" : "text-zinc-500")}>
                  {event.type.replace(/-/g, " ").toUpperCase()}
                </span>
                <span className={cn("px-1.5 py-0.5 rounded border text-[9px]", severityColor(event.severity))}>
                  {event.severity}
                </span>
              </div>
              <div className="text-zinc-500">{event.target} — {event.timestamp}</div>
              <div className="text-zinc-600 mt-0.5 leading-tight">{event.impact}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Terminal Log ─────────────────────────────────────────────────────────────

function TerminalLog({ logs }: { logs: LogEntry[] }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="bg-zinc-950/80 rounded-xl border border-zinc-800/60 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800/60 bg-zinc-900/40">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
        </div>
        <Terminal className="w-3.5 h-3.5 text-zinc-500 ml-2" />
        <span className="text-[10px] font-mono text-zinc-500 tracking-widest">pipeline.log — run #2847</span>
        <div className="ml-auto flex items-center gap-1.5">
          <motion.div
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-emerald-400"
          />
          <span className="text-[9px] font-mono text-emerald-400">STREAMING</span>
        </div>
      </div>
      <div className="h-52 overflow-y-auto p-4 space-y-1 font-mono text-[11px]">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 leading-relaxed">
            <span className="text-zinc-600 flex-shrink-0">{log.time}</span>
            <span className={cn("flex-shrink-0 w-12", logLevelColor(log.level))}>{log.level}</span>
            <span className="text-zinc-400">{log.message}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

// ─── Metric Card ──────────────────────────────────────────────────────────────

function MetricCard({
  label,
  value,
  unit,
  trend,
  color,
  icon,
}: {
  label: string;
  value: string;
  unit?: string;
  trend?: "up" | "down" | "neutral";
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <motion.div
      variants={scaleIn}
      whileHover={{ y: -2, scale: 1.02 }}
      className="relative p-4 rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm overflow-hidden group"
    >
      <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300", `bg-gradient-to-br ${color} opacity-5`)} />
      <div className="flex items-start justify-between mb-3">
        <span className="text-zinc-500">{icon}</span>
        {trend && (
          <span className={trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-zinc-500"}>
            {trend === "up" ? <TrendingUp className="w-3.5 h-3.5" /> : trend === "down" ? <TrendingDown className="w-3.5 h-3.5" /> : null}
          </span>
        )}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-mono font-bold text-zinc-100">{value}</span>
        {unit && <span className="text-xs font-mono text-zinc-500">{unit}</span>}
      </div>
      <div className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase mt-1">{label}</div>
    </motion.div>
  );
}

// ─── Gate Decision Panel ──────────────────────────────────────────────────────

function GateDecisionPanel({ stages }: { stages: PipelineStage[] }) {
  const [decision, setDecision] = useState<"pending" | "approved" | "rejected">("pending");

  const totalTests = stages.reduce((a, s) => a + s.tests, 0);
  const totalPassed = stages.reduce((a, s) => a + s.passed, 0);
  const totalFailed = stages.reduce((a, s) => a + s.failed, 0);
  const passRate = totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(1) : "0.0";
  const avgCoverage = (() => {
    const covered = stages.filter((s) => s.coverage > 0);
    if (covered.length === 0) return "0.0";
    return (covered.reduce((a, s) => a + s.coverage, 0) / covered.length).toFixed(1);
  })();

  const gateChecks = [
    { label: "Pass Rate", value: `${passRate}%`, threshold: "≥ 95%", ok: parseFloat(passRate) >= 95 },
    { label: "Coverage", value: `${avgCoverage}%`, threshold: "≥ 85%", ok: parseFloat(avgCoverage) >= 85 },
    { label: "Critical Failures", value: `${totalFailed}`, threshold: "≤ 5", ok: totalFailed <= 5 },
    { label: "Chaos Validated", value: "Pending", threshold: "Required", ok: false },
    { label: "Security Scan", value: "Pending", threshold: "0 Critical CVEs", ok: false },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <GitBranch className="w-4 h-4 text-emerald-400" />
        <span className="text-sm font-mono text-zinc-300 tracking-wide">Deployment Gate</span>
        <span className="ml-auto text-[10px] font-mono text-zinc-600">main → production</span>
      </div>

      <div className="space-y-2">
        {gateChecks.map((check) => (
          <div key={check.label} className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-900/40 border border-zinc-800/30">
            <span className={check.ok ? "text-emerald-400" : "text-zinc-600"}>
              {check.ok ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
            </span>
            <span className="text-[11px] font-mono text-zinc-400 flex-1">{check.label}</span>
            <span className={cn("text-[11px] font-mono font-semibold", check.ok ? "text-emerald-400" : "text-zinc-500")}>
              {check.value}
            </span>
            <span className="text-[9px] font-mono text-zinc-600">{check.threshold}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setDecision("approved")}
          className={cn(
            "flex-1 py-2.5 rounded-xl border font-mono text-xs font-semibold tracking-widest uppercase transition-all duration-200",
            decision === "approved"
              ? "bg-emerald-500/20 border-emerald-500/60 text-emerald-300"
              : "bg-zinc-900/40 border-zinc-800 text-zinc-500 hover:border-emerald-500/30 hover:text-emerald-400"
          )}
        >
          Approve
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setDecision("rejected")}
          className={cn(
            "flex-1 py-2.5 rounded-xl border font-mono text-xs font-semibold tracking-widest uppercase transition-all duration-200",
            decision === "rejected"
              ? "bg-red-500/20 border-red-500/60 text-red-300"
              : "bg-zinc-900/40 border-zinc-800 text-zinc-500 hover:border-red-500/30 hover:text-red-400"
          )}
        >
          Reject
        </motion.button>
      </div>

      <AnimatePresence>
        {decision !== "pending" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={cn(
              "p-3 rounded-xl border text-[11px] font-mono",
              decision === "approved"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-red-500/10 border-red-500/30 text-red-400"
            )}
          >
            {decision === "approved"
              ? "Gate APPROVED — deployment to production authorized. Rollback window: 15 minutes."
              : "Gate REJECTED — deployment blocked. Notify team and open incident ticket."}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Sparkline ────────────────────────────────────────────────────────────────

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const w = 120;
  const h = 32;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PipelinePage() {
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES);
  const [chaosEvents, setChaosEvents] = useState<ChaosEvent[]>(INITIAL_CHAOS_EVENTS);
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [isLocked, setIsLocked] = useState(true);
  const [selectedStageId, setSelectedStageId] = useState<string | null>("integration");
  const [pipelineRunning, setPipelineRunning] = useState(true);
  const [systemHealth, setSystemHealth] = useState(94.2);
  const [p99Latency, setP99Latency] = useState(312);
  const [throughput, setThroughput] = useState(847);
  const [errorRate, setErrorRate] = useState(0.8);
  const [latencyHistory, setLatencyHistory] = useState<number[]>([280, 295, 310, 290, 320, 312, 305, 318, 312, 308]);
  const [throughputHistory, setThroughputHistory] = useState<number[]>([820, 835, 850, 840, 860, 847, 855, 848, 852, 847]);
  const [errorHistory, setErrorHistory] = useState<number[]>([0.6, 0.7, 0.9, 0.8, 1.1, 0.8, 0.7, 0.9, 0.8, 0.8]);
  const logIdRef = useRef(INITIAL_LOGS.length + 1);

  const addLog = useCallback((level: LogEntry["level"], message: string) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
    setLogs((prev) => [
      ...prev.slice(-40),
      { id: `l${logIdRef.current++}`, time, level, message },
    ]);
  }, []);

  // Simulate live metrics
  useEffect(() => {
    const interval = setInterval(() => {
      setP99Latency((v) => Math.max(180, Math.min(900, v + (Math.random() - 0.48) * 30)));
      setThroughput((v) => Math.max(600, Math.min(1200, v + (Math.random() - 0.5) * 40)));
      setErrorRate((v) => Math.max(0.1, Math.min(5, v + (Math.random() - 0.5) * 0.3)));
      setSystemHealth((v) => Math.max(85, Math.min(99.9, v + (Math.random() - 0.5) * 0.5)));
      setLatencyHistory((prev) => [...prev.slice(-9), p99Latency]);
      setThroughputHistory((prev) => [...prev.slice(-9), throughput]);
      setErrorHistory((prev) => [...prev.slice(-9), errorRate]);
    }, 2500);
    return () => clearInterval(interval);
  }, [p99Latency, throughput, errorRate]);

  // Simulate pipeline progress
  useEffect(() => {
    if (!pipelineRunning) return;
    const interval = setInterval(() => {
      setStages((prev) => {
        const runningIdx = prev.findIndex((s) => s.status === "running");
        if (runningIdx === -1) return prev;
        const updated = [...prev];
        const stage = { ...updated[runningIdx] };
        const newPassed = Math.min(stage.tests, stage.passed + Math.floor(Math.random() * 8));
        stage.passed = newPassed;
        updated[runningIdx] = stage;
        return updated;
      });
    }, 800);
    return () => clearInterval(interval);
  }, [pipelineRunning]);

  const handleInjectFault = useCallback(
    (type: FaultType, severity: SeverityLevel) => {
      const targets = ["api-gateway-pod", "worker-node-03", "postgres-primary", "redis-cache", "auth-service"];
      const target = targets[Math.floor(Math.random() * targets.length)] ?? "api-gateway-pod";
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
      const impacts: Record<FaultType, string> = {
        "network-latency": "P99 latency spiking — monitoring recovery",
        "cpu-spike": "CPU at 95% — auto-scaler evaluating",
        "memory-leak": "Memory pressure detected — GC thrashing",
        "db-timeout": "DB pool exhausted — queuing requests",
        "pod-kill": "Pod terminated — Kubernetes rescheduling",
        "disk-io": "Disk I/O throttled — write queue growing",
      };
      const newEvent: ChaosEvent = {
        id: `ce${Date.now()}`,
        type,
        severity,
        target,
        timestamp: time,
        status: "injecting",
        impact: impacts[type] ?? "Fault injected — monitoring",
        duration: 30,
      };
      setChaosEvents((prev) => [newEvent, ...prev].slice(0, 8));
      addLog("CHAOS", `Fault injected: ${type} on ${target} [severity=${severity}]`);
      setP99Latency((v) => v + (severity === "critical" ? 300 : severity === "high" ? 150 : 60));
      setTimeout(() => {
        setChaosEvents((prev) =>
          prev.map((e) => (e.id === newEvent.id ? { ...e, status: "active" } : e))
        );
        addLog("WARN", `Fault active: ${type} — system under stress`);
      }, 1500);
      setTimeout(() => {
        setChaosEvents((prev) =>
          prev.map((e) =>
            e.id === newEvent.id
              ? { ...e, status: "resolved", impact: `${impacts[type] ?? "Fault"} — system recovered` }
              : e
          )
        );
        addLog("INFO", `Fault resolved: ${type} — system stabilized`);
      }, 8000);
    },
    [addLog]
  );

  const handleResetPipeline = () => {
    setStages(INITIAL_STAGES.map((s) => ({ ...s, status: "idle" as StageStatus, duration: null, passed: 0, failed: 0 })));
    setPipelineRunning(false);
    addLog("INFO", "Pipeline reset — all stages cleared");
  };

  const handleStartPipeline = () => {
    setStages((prev) =>
      prev.map((s, i) => (i === 0 ? { ...s, status: "running" as StageStatus } : { ...s, status: "idle" as StageStatus }))
    );
    setPipelineRunning(true);
    addLog("INFO", "Pipeline run initiated — starting static analysis");
  };

  const selectedStage = stages.find((s) => s.id === selectedStageId) ?? null;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Grid matrix overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Page Header ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-2"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/20">
              <motion.div
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-red-400"
              />
              <span className="text-[10px] font-mono text-red-400 tracking-widest uppercase">Chaos Engineering Active</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
              <Activity className="w-3 h-3 text-amber-400" />
              <span className="text-[10px] font-mono text-amber-400 tracking-widest uppercase">Pipeline Running</span>
            </div>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-3xl sm:text-4xl font-mono font-bold tracking-tight text-zinc-100"
          >
            Chaos Engineering{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">
              Pipeline Gate
            </span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-sm font-mono text-zinc-500 max-w-2xl leading-relaxed">
            Production-grade chaos engineering controls integrated with the CI/CD pipeline gate. Inject faults, observe system resilience, and enforce quality thresholds before every deployment.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex items-center gap-2 text-[11px] font-mono text-zinc-600">
            <span className="text-emerald-400">{CANDIDATE_NAME}</span>
            <span>/</span>
            <span>{CANDIDATE_ROLE}</span>
            <span>/</span>
            <span>Run #2847</span>
          </motion.div>
        </motion.div>

        {/* ── Live Metrics Row ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <MetricCard
            label="System Health"
            value={systemHealth.toFixed(1)}
            unit="%"
            trend="up"
            color="from-emerald-500/10 to-transparent"
            icon={<Shield className="w-4 h-4" />}
          />
          <MetricCard
            label="P99 Latency"
            value={p99Latency.toFixed(0)}
            unit="ms"
            trend={p99Latency > 400 ? "down" : "up"}
            color="from-blue-500/10 to-transparent"
            icon={<Activity className="w-4 h-4" />}
          />
          <MetricCard
            label="Throughput"
            value={throughput.toFixed(0)}
            unit="rps"
            trend="up"
            color="from-purple-500/10 to-transparent"
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <MetricCard
            label="Error Rate"
            value={errorRate.toFixed(2)}
            unit="%"
            trend={errorRate > 2 ? "down" : "neutral"}
            color="from-red-500/10 to-transparent"
            icon={<AlertCircle className="w-4 h-4" />}
          />
        </motion.div>

        {/* ── Conveyor Pipeline ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="p-5 rounded-2xl border border-zinc-800/60 bg-zinc-900/30 backdrop-blur-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-mono text-zinc-300 tracking-wide">ConveyorPipeline</span>
              <span className="text-[10px] font-mono text-zinc-600">— click a stage to inspect</span>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleResetPipeline}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-700 bg-zinc-800/40 text-zinc-400 text-xs font-mono hover:border-zinc-600 transition-all duration-200"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStartPipeline}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 text-xs font-mono hover:bg-emerald-500/20 transition-all duration-200"
              >
                <Play className="w-3 h-3" />
                Run Pipeline
              </motion.button>
            </div>
          </div>

          <ConveyorPipeline stages={stages} onStageClick={setSelectedStageId} />

          {/* Stage detail */}
          <AnimatePresence mode="wait">
            {selectedStage && (
              <motion.div
                key={selectedStage.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className={cn("rounded-xl border p-4 space-y-3", statusBg(selectedStage.status))}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={statusColor(selectedStage.status)}>{selectedStage.icon}</span>
                    <span className="text-sm font-mono font-semibold text-zinc-200">{selectedStage.name}</span>
                    <span className={cn("text-[10px] font-mono px-2 py-0.5 rounded-full border", statusBg(selectedStage.status), statusColor(selectedStage.status))}>
                      {selectedStage.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-500">
                    {selectedStage.gate === "manual" ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    {selectedStage.gate} gate
                  </div>
                </div>

                {selectedStage.tests > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center">
                      <div className="text-lg font-mono font-bold text-zinc-100">{selectedStage.tests}</div>
                      <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-mono font-bold text-emerald-400">{selectedStage.passed}</div>
                      <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Passed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-mono font-bold text-red-400">{selectedStage.failed}</div>
                      <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Failed</div>
                    </div>
                  </div>
                )}

                {selectedStage.coverage > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                      <span>Coverage</span>
                      <span className="text-emerald-400">{selectedStage.coverage.toFixed(1)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedStage.coverage}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                      />
                    </div>
                  </div>
                )}

                {selectedStage.status === "running" && selectedStage.tests > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                      <span>Progress</span>
                      <span className="text-amber-400">{selectedStage.tests > 0 ? ((selectedStage.passed / selectedStage.tests) * 100).toFixed(0) : 0}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400"
                        style={{ width: `${selectedStage.tests > 0 ? (selectedStage.passed / selectedStage.tests) * 100 : 0}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Main Grid: Chaos + Gate ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chaos Control Panel */}
          <motion.div
            variants={slideInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="lg:col-span-2 p-5 rounded-2xl border border-zinc-800/60 bg-zinc-900/30 backdrop-blur-sm"
          >
            <ChaosControlPanel
              events={chaosEvents}
              onInject={handleInjectFault}
              isLocked={isLocked}
              onToggleLock={() => setIsLocked((v) => !v)}
            />
          </motion.div>

          {/* Gate Decision Panel */}
          <motion.div
            variants={slideInRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="p-5 rounded-2xl border border-zinc-800/60 bg-zinc-900/30 backdrop-blur-sm"
          >
            <GateDecisionPanel stages={stages} />
          </motion.div>
        </div>

        {/* ── Telemetry Sparklines ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {[
            { label: "P99 Latency Trend", data: latencyHistory, color: "#60a5fa", unit: "ms" },
            { label: "Throughput Trend", data: throughputHistory, color: "#34d399", unit: "rps" },
            { label: "Error Rate Trend", data: errorHistory, color: "#f87171", unit: "%" },
          ].map((chart) => (
            <motion.div
              key={chart.label}
              variants={scaleIn}
              whileHover={{ y: -2 }}
              className="p-4 rounded-xl border border-zinc-800/60 bg-zinc-900/40 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">{chart.label}</span>
                <span className="text-xs font-mono font-bold" style={{ color: chart.color }}>
                  {(chart.data[chart.data.length - 1] ?? 0).toFixed(chart.unit === "%" ? 2 : 0)}{chart.unit}
                </span>
              </div>
              <div className="flex items-end">
                <Sparkline data={chart.data} color={chart.color} />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Terminal Log ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-mono text-zinc-300">Pipeline Log Stream</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => addLog("INFO", "Manual checkpoint — operator acknowledged")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-700 bg-zinc-800/40 text-zinc-400 text-xs font-mono hover:border-zinc-600 transition-all duration-200"
            >
              <Eye className="w-3 h-3" />
              Acknowledge
            </motion.button>
          </div>
          <TerminalLog logs={logs} />
        </motion.div>

        {/* ── Chaos Engineering Principles ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="space-y-4"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-2">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase px-3">Chaos Engineering Principles</span>
            <div className="h-px flex-1 bg-zinc-800" />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: <Zap className="w-5 h-5" />,
                title: "Hypothesis-Driven",
                desc: "Every chaos experiment starts with a measurable hypothesis about system behavior under stress.",
                color: "text-yellow-400",
              },
              {
                icon: <Shield className="w-5 h-5" />,
                title: "Blast Radius Control",
                desc: "Faults are scoped to isolated environments with automatic rollback triggers at defined thresholds.",
                color: "text-emerald-400",
              },
              {
                icon: <Activity className="w-5 h-5" />,
                title: "Continuous Observability",
                desc: "Real-time telemetry across all layers ensures no fault goes undetected during injection.",
                color: "text-blue-400",
              },
              {
                icon: <GitBranch className="w-5 h-5" />,
                title: "Pipeline Integration",
                desc: "Chaos validation is a mandatory gate before production deployment, not an afterthought.",
                color: "text-purple-400",
              },
            ].map((principle) => (
              <motion.div
                key={principle.title}
                variants={scaleIn}
                whileHover={{ y: -3, scale: 1.02 }}
                className="p-4 rounded-xl border border-zinc-800/60 bg-zinc-900/30 space-y-2 group"
              >
                <span className={cn("block", principle.color)}>{principle.icon}</span>
                <div className="text-sm font-mono font-semibold text-zinc-200">{principle.title}</div>
                <p className="text-[11px] font-mono text-zinc-500 leading-relaxed">{principle.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Resilience Score ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="p-6 rounded-2xl border border-zinc-800/60 bg-zinc-900/30 backdrop-blur-sm"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span className="text-base font-mono font-semibold text-zinc-200">System Resilience Score</span>
              </div>
              <p className="text-xs font-mono text-zinc-500">
                Composite score across fault tolerance, recovery time, and blast radius containment.
              </p>
            </div>
            <div className="flex items-center gap-6">
              {[
                { label: "Fault Tolerance", score: 87 },
                { label: "Recovery Time", score: 92 },
                { label: "Blast Containment", score: 94 },
              ].map((metric) => (
                <div key={metric.label} className="text-center">
                  <div className="text-2xl font-mono font-bold text-emerald-400">{metric.score}</div>
                  <div className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest mt-0.5">{metric.label}</div>
                </div>
              ))}
              <div className="text-center border-l border-zinc-800 pl-6">
                <div className="text-3xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-b from-emerald-300 to-emerald-500">
                  91
                </div>
                <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">Overall</div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { label: "Fault Tolerance", score: 87, color: "from-emerald-500 to-emerald-400" },
              { label: "Recovery Time", score: 92, color: "from-blue-500 to-blue-400" },
              { label: "Blast Containment", score: 94, color: "from-purple-500 to-purple-400" },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                  <span>{bar.label}</span>
                  <span>{bar.score}/100</span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${bar.score}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
                    className={cn("h-full rounded-full bg-gradient-to-r", bar.color)}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Footer attribution ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center py-4 border-t border-zinc-800/40"
        >
          <p className="text-[11px] font-mono text-zinc-600">
            Chaos Engineering Pipeline Gate — {CANDIDATE_NAME} / {CANDIDATE_ROLE} at {CANDIDATE_COMPANY}
          </p>
        </motion.div>
      </div>
    </div>
  );
}