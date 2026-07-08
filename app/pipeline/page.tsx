"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, XCircle, Clock, Zap, Shield, Terminal, Cpu, Wifi, Timer, Play, RotateCcw, ChevronRight, AlertCircle, Layers, GitBranch, Lock, FlaskConical, Bug, Radio } from 'lucide-react';
import { fadeInUp, staggerContainer, scaleIn, fadeIn } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Types ───────────────────────────────────────────────────────────────────

type StageStatus = "idle" | "running" | "passed" | "failed" | "skipped";

interface PipelineStage {
  id: string;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  duration: number;
  status: StageStatus;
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
    duration: 1200,
    status: "idle",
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
    duration: 2400,
    status: "idle",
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
    duration: 3800,
    status: "idle",
    metrics: [
      { label: "Mutants", value: "1,204" },
      { label: "Score", value: "89.4%" },
    ],
  },
  {
    id: "api",
    label: "API Integration",
    sublabel: "REST Assured + Postman",
    icon: <Radio className="w-4 h-4" />,
    duration: 2800,
    status: "idle",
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
    duration: 5200,
    status: "idle",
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
    duration: 3200,
    status: "idle",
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
    severity: "critical" as const,
    message: "DNS resolution failures injected for external dependencies",
    impact: "Service discovery degraded, fallback cache activated",
  },
];

const severityColors: Record<string, string> = {
  low: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  medium: "text-amber-400 bg-amber-400/10 border-amber-400/30",
  high: "text-orange-400 bg-orange-400/10 border-orange-400/30",
  critical: "text-red-400 bg-red-400/10 border-red-400/30",
};

const stageStatusColors: Record<StageStatus, string> = {
  idle: "border-zinc-700 bg-zinc-900/50 text-zinc-500",
  running: "border-emerald-500/60 bg-emerald-500/5 text-emerald-400",
  passed: "border-emerald-500 bg-emerald-500/10 text-emerald-400",
  failed: "border-red-500 bg-red-500/10 text-red-400",
  skipped: "border-zinc-600 bg-zinc-800/50 text-zinc-600",
};

// ─── Variants ─────────────────────────────────────────────────────────────────

const slideUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const connectorVariants: Variants = {
  idle: { scaleX: 0, originX: 0 },
  active: { scaleX: 1, originX: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <motion.div
      variants={scaleIn}
      className="relative rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-4 overflow-hidden group hover:border-emerald-500/30 transition-colors duration-300"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/20 to-transparent" />
      <div className={`text-xs font-mono tracking-widest uppercase mb-1 ${accent}`}>
        {label}
      </div>
      <div className="text-2xl font-mono font-bold text-zinc-100 tracking-tight">
        {value}
      </div>
      <div className="text-xs font-mono text-zinc-500 mt-0.5">{sub}</div>
    </motion.div>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const color = severityColors[severity] ?? "text-zinc-400 bg-zinc-400/10 border-zinc-400/30";
  return (
    <span className={`text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${color}`}>
      {severity}
    </span>
  );
}

// ─── ConveyorPipeline ─────────────────────────────────────────────────────────

function ConveyorPipeline({
  stages,
  isRunning,
  onRun,
  onReset,
  systemHealth,
}: {
  stages: PipelineStage[];
  isRunning: boolean;
  onRun: () => void;
  onReset: () => void;
  systemHealth: number;
}) {
  const passedCount = stages.filter((s) => s.status === "passed").length;
  const failedCount = stages.filter((s) => s.status === "failed").length;
  const runningIdx = stages.findIndex((s) => s.status === "running");

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={onRun}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 text-black text-sm font-mono font-bold tracking-wide disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-400 transition-colors duration-200"
          >
            <Play className="w-3.5 h-3.5" />
            {isRunning ? "Running..." : "Run Pipeline"}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={onReset}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-700 text-zinc-400 text-sm font-mono tracking-wide disabled:opacity-50 disabled:cursor-not-allowed hover:border-zinc-500 hover:text-zinc-200 transition-colors duration-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </motion.button>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <CheckCircle className="w-3.5 h-3.5" />
            {passedCount} passed
          </span>
          <span className="flex items-center gap-1.5 text-red-400">
            <XCircle className="w-3.5 h-3.5" />
            {failedCount} failed
          </span>
          <span className="flex items-center gap-1.5 text-zinc-500">
            <Activity className="w-3.5 h-3.5" />
            Health {systemHealth.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Pipeline track */}
      <div className="relative">
        {/* Background track */}
        <div className="absolute top-[52px] left-8 right-8 h-0.5 bg-zinc-800" />

        {/* Stages */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {stages.map((stage, idx) => {
            const isActive = stage.status === "running";
            const isPassed = stage.status === "passed";
            const isFailed = stage.status === "failed";

            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08, duration: 0.4 }}
                className="flex flex-col items-center gap-2"
              >
                {/* Node */}
                <div className="relative">
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 rounded-full bg-emerald-500/30"
                      animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                    />
                  )}
                  <motion.div
                    animate={
                      isActive
                        ? { borderColor: ["#10b981", "#34d399", "#10b981"] }
                        : {}
                    }
                    transition={{ duration: 1.2, repeat: Infinity }}
                    className={`relative w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${stageStatusColors[stage.status]}`}
                  >
                    {isPassed && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                    {isFailed && <XCircle className="w-5 h-5 text-red-400" />}
                    {isActive && (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      >
                        <Activity className="w-5 h-5 text-emerald-400" />
                      </motion.div>
                    )}
                    {stage.status === "idle" && (
                      <span className="text-zinc-600">{stage.icon}</span>
                    )}
                    {stage.status === "skipped" && (
                      <span className="text-zinc-600">{stage.icon}</span>
                    )}
                  </motion.div>
                  {/* Stage index */}
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                    <span className="text-[8px] font-mono text-zinc-500">{idx + 1}</span>
                  </div>
                </div>

                {/* Label */}
                <div className="text-center">
                  <div className={`text-[10px] font-mono font-bold tracking-wide leading-tight ${
                    isPassed ? "text-emerald-400" : isFailed ? "text-red-400" : isActive ? "text-emerald-300" : "text-zinc-500"
                  }`}>
                    {stage.label}
                  </div>
                  <div className="text-[9px] font-mono text-zinc-600 mt-0.5 leading-tight">
                    {stage.sublabel}
                  </div>
                </div>

                {/* Metrics (shown when passed) */}
                <AnimatePresence>
                  {isPassed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="w-full space-y-0.5"
                    >
                      {(stage.metrics ?? []).map((m) => (
                        <div key={m.label} className="flex justify-between text-[9px] font-mono px-1">
                          <span className="text-zinc-600">{m.label}</span>
                          <span className="text-emerald-500">{m.value}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Progress bar */}
        {isRunning && runningIdx >= 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-[10px] font-mono text-zinc-500 mb-1">
              <span>Pipeline Progress</span>
              <span>{Math.round(((runningIdx) / stages.length) * 100)}%</span>
            </div>
            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full"
                animate={{ width: `${((runningIdx) / stages.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Stage detail cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
        {stages.map((stage) => (
          <motion.div
            key={stage.id}
            layout
            className={`rounded-lg border p-3 transition-all duration-500 ${
              stage.status === "passed"
                ? "border-emerald-500/40 bg-emerald-500/5"
                : stage.status === "failed"
                ? "border-red-500/40 bg-red-500/5"
                : stage.status === "running"
                ? "border-emerald-500/30 bg-zinc-900/80"
                : "border-zinc-800/60 bg-zinc-900/40"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className={
                  stage.status === "passed" ? "text-emerald-400" :
                  stage.status === "failed" ? "text-red-400" :
                  stage.status === "running" ? "text-emerald-300" : "text-zinc-600"
                }>
                  {stage.icon}
                </span>
                <span className="text-[11px] font-mono font-bold text-zinc-300">
                  {stage.label}
                </span>
              </div>
              <span className={`text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded ${
                stage.status === "passed" ? "text-emerald-400 bg-emerald-400/10" :
                stage.status === "failed" ? "text-red-400 bg-red-400/10" :
                stage.status === "running" ? "text-amber-400 bg-amber-400/10" :
                "text-zinc-600 bg-zinc-800"
              }`}>
                {stage.status}
              </span>
            </div>
            <div className="space-y-1">
              {(stage.metrics ?? []).map((m) => (
                <div key={m.label} className="flex justify-between text-[10px] font-mono">
                  <span className="text-zinc-600">{m.label}</span>
                  <span className={stage.status === "passed" ? "text-emerald-400" : "text-zinc-500"}>
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── ChaosControlPanel ────────────────────────────────────────────────────────

function ChaosControlPanel({
  params,
  onParamChange,
  onTriggerChaos,
  onInjectFault,
  systemHealth,
}: {
  params: ChaosParams;
  onParamChange: (key: keyof ChaosParams, value: number) => void;
  onTriggerChaos: () => void;
  onInjectFault: (type: string) => void;
  systemHealth: number;
}) {
  const healthColor =
    systemHealth > 90 ? "text-emerald-400" :
    systemHealth > 75 ? "text-amber-400" :
    "text-red-400";

  const sliders: { key: keyof ChaosParams; label: string; unit: string; max: number; icon: React.ReactNode; color: string }[] = [
    {
      key: "packetLoss",
      label: "Network Packet Loss",
      unit: "%",
      max: 100,
      icon: <Wifi className="w-4 h-4" />,
      color: "from-blue-600 to-blue-400",
    },
    {
      key: "jitter",
      label: "Network Jitter",
      unit: "ms",
      max: 500,
      icon: <Timer className="w-4 h-4" />,
      color: "from-amber-600 to-amber-400",
    },
    {
      key: "cpuStarvation",
      label: "CPU Starvation",
      unit: "%",
      max: 100,
      icon: <Cpu className="w-4 h-4" />,
      color: "from-red-600 to-red-400",
    },
  ];

  const faultTypes = [
    { id: "NETWORK_PARTITION", label: "Network Partition", icon: <Wifi className="w-3.5 h-3.5" /> },
    { id: "MEMORY_PRESSURE", label: "Memory Pressure", icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: "DNS_CHAOS", label: "DNS Chaos", icon: <Radio className="w-3.5 h-3.5" /> },
    { id: "DISK_SATURATION", label: "Disk Saturation", icon: <Layers className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      {/* System health indicator */}
      <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/60">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${
            systemHealth > 90 ? "bg-emerald-400" : systemHealth > 75 ? "bg-amber-400" : "bg-red-400"
          }`} />
          <span className="text-sm font-mono text-zinc-400">System Health</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-32 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${
                systemHealth > 90 ? "bg-emerald-500" : systemHealth > 75 ? "bg-amber-500" : "bg-red-500"
              }`}
              animate={{ width: `${systemHealth}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <span className={`text-lg font-mono font-bold ${healthColor}`}>
            {systemHealth.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-5">
        {sliders.map((slider) => {
          const val = params[slider.key] ?? 0;
          const pct = (val / slider.max) * 100;
          return (
            <div key={slider.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-mono text-zinc-400">
                  <span className="text-zinc-500">{slider.icon}</span>
                  {slider.label}
                </div>
                <span className="text-sm font-mono font-bold text-zinc-200">
                  {val}{slider.unit}
                </span>
              </div>
              <div className="relative h-2 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className={`absolute left-0 top-0 h-full rounded-full bg-gradient-to-r ${slider.color}`}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={slider.max}
                value={val}
                onChange={(e) => onParamChange(slider.key, Number(e.target.value))}
                className="w-full h-1 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-emerald-400 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(52,211,153,0.6)]"
              />
            </div>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-3">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onTriggerChaos}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-500 text-white text-sm font-mono font-bold tracking-wide hover:from-red-500 hover:to-red-400 transition-all duration-200 shadow-[0_0_20px_rgba(239,68,68,0.3)]"
        >
          <Zap className="w-4 h-4" />
          Trigger Chaos
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onInjectFault("NETWORK_PARTITION")}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-amber-500/50 text-amber-400 text-sm font-mono font-bold tracking-wide hover:bg-amber-500/10 hover:border-amber-400 transition-all duration-200"
        >
          <AlertTriangle className="w-4 h-4" />
          Inject Fault
        </motion.button>
      </div>

      {/* Quick fault injection */}
      <div className="space-y-2">
        <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase">
          Quick Fault Injection
        </div>
        <div className="grid grid-cols-2 gap-2">
          {faultTypes.map((ft) => (
            <motion.button
              key={ft.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onInjectFault(ft.id)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-900/60 text-zinc-500 text-[11px] font-mono hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/5 transition-all duration-200"
            >
              {ft.icon}
              {ft.label}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── FaultEventLog ────────────────────────────────────────────────────────────

function FaultEventLog({ events }: { events: FaultEvent[] }) {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [events]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-mono text-zinc-300 tracking-wide">Fault Event Log</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          <span className="text-[10px] font-mono text-zinc-500">LIVE</span>
        </div>
      </div>

      <div
        ref={logRef}
        className="h-72 overflow-y-auto space-y-2 pr-1 scrollbar-thin"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#27272a transparent" }}
      >
        <AnimatePresence initial={false}>
          {events.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <span className="text-xs font-mono text-zinc-600">
                No fault events recorded. Trigger chaos to begin.
              </span>
            </div>
          ) : (
            [...events].reverse().map((event) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.3 }}
                className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={event.severity} />
                    <span className="text-[11px] font-mono font-bold text-zinc-300 tracking-wide">
                      {event.type}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-600">{event.timestamp}</span>
                </div>
                <p className="text-[11px] font-mono text-zinc-400 leading-relaxed">
                  {event.message}
                </p>
                <div className="flex items-start gap-1.5">
                  <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span className="text-[10px] font-mono text-amber-500/80">{event.impact}</span>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PipelinePage() {
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES);
  const [isRunning, setIsRunning] = useState(false);
  const [systemHealth, setSystemHealth] = useState(98.4);
  const [faultEvents, setFaultEvents] = useState<FaultEvent[]>([]);
  const [chaosParams, setChaosParams] = useState<ChaosParams>({
    packetLoss: 0,
    jitter: 0,
    cpuStarvation: 0,
  });
  const [eventCounter, setEventCounter] = useState(0);
  const [mounted, setMounted] = useState(false);
  const runRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getTimestamp = useCallback(() => {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    const s = String(now.getSeconds()).padStart(2, "0");
    return `${h}:${m}:${s}`;
  }, []);

  const handleParamChange = useCallback((key: keyof ChaosParams, value: number) => {
    setChaosParams((prev) => ({ ...prev, [key]: value }));
    // Health impact from slider changes
    setSystemHealth((h) => {
      const impact = value * 0.04;
      return Math.max(40, Math.min(99.9, h - impact * 0.1));
    });
  }, []);

  const addFaultEvent = useCallback((template: typeof FAULT_TEMPLATES[number], ts: string, id: string) => {
    const event: FaultEvent = {
      id,
      timestamp: ts,
      type: template.type,
      severity: template.severity,
      message: template.message,
      impact: template.impact,
    };
    setFaultEvents((prev) => [...prev.slice(-49), event]);
  }, []);

  const handleTriggerChaos = useCallback(() => {
    const ts = getTimestamp();
    const idx = Math.floor(Math.abs(chaosParams.packetLoss + chaosParams.jitter) % FAULT_TEMPLATES.length);
    const template = FAULT_TEMPLATES[idx] ?? FAULT_TEMPLATES[0];
    setEventCounter((c) => {
      const newId = `evt-${c + 1}`;
      addFaultEvent(template, ts, newId);
      return c + 1;
    });

    // Health drop based on params
    const severity =
      (chaosParams.packetLoss / 100) * 15 +
      (chaosParams.jitter / 500) * 10 +
      (chaosParams.cpuStarvation / 100) * 20;
    setSystemHealth((h) => Math.max(35, h - severity));

    // Recover slowly
    setTimeout(() => {
      setSystemHealth((h) => Math.min(99.9, h + severity * 0.4));
    }, 5000);
  }, [chaosParams, getTimestamp, addFaultEvent]);

  const handleInjectFault = useCallback((type: string) => {
    const ts = getTimestamp();
    const template = FAULT_TEMPLATES.find((f) => f.type === type) ?? FAULT_TEMPLATES[0];
    setEventCounter((c) => {
      const newId = `evt-${c + 1}`;
      addFaultEvent(template, ts, newId);
      return c + 1;
    });
    setSystemHealth((h) => Math.max(40, h - 8));
    setTimeout(() => setSystemHealth((h) => Math.min(99.9, h + 4)), 4000);
  }, [getTimestamp, addFaultEvent]);

  const handleRunPipeline = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    runRef.current = true;

    const stagesCopy = INITIAL_STAGES.map((s) => ({ ...s, status: "idle" as StageStatus }));
    setStages(stagesCopy);

    let currentIdx = 0;

    const runNextStage = () => {
      if (!runRef.current || currentIdx >= INITIAL_STAGES.length) {
        setIsRunning(false);
        runRef.current = false;
        return;
      }

      const idx = currentIdx;
      setStages((prev) =>
        prev.map((s, i) => (i === idx ? { ...s, status: "running" } : s))
      );

      const stage = INITIAL_STAGES[idx];
      const duration = stage?.duration ?? 2000;

      // Chaos-influenced failure probability
      const failProb =
        (chaosParams.packetLoss / 100) * 0.25 +
        (chaosParams.cpuStarvation / 100) * 0.2 +
        (chaosParams.jitter / 500) * 0.1;

      setTimeout(() => {
        const failed = Math.random() < failProb;
        setStages((prev) =>
          prev.map((s, i) =>
            i === idx ? { ...s, status: failed ? "failed" : "passed" } : s
          )
        );

        if (failed) {
          const ts = getTimestamp();
          const template = FAULT_TEMPLATES[2] ?? FAULT_TEMPLATES[0];
          setEventCounter((c) => {
            addFaultEvent(
              { ...template, type: `STAGE_FAILURE:${stage?.id ?? "unknown"}`, severity: "high" },
              ts,
              `evt-stage-${c + 1}`
            );
            return c + 1;
          });
          setSystemHealth((h) => Math.max(40, h - 5));
          // Mark remaining as skipped
          setStages((prev) =>
            prev.map((s, i) => (i > idx ? { ...s, status: "skipped" } : s))
          );
          setIsRunning(false);
          runRef.current = false;
          return;
        }

        currentIdx++;
        runNextStage();
      }, duration);
    };

    runNextStage();
  }, [isRunning, chaosParams, getTimestamp, addFaultEvent]);

  const handleReset = useCallback(() => {
    runRef.current = false;
    setIsRunning(false);
    setStages(INITIAL_STAGES.map((s) => ({ ...s, status: "idle" })));
  }, []);

  // Ambient health drift
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      setSystemHealth((h) => {
        const drift = (Math.random() - 0.48) * 0.3;
        return Math.max(40, Math.min(99.9, h + drift));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [mounted]);

  const passedStages = stages.filter((s) => s.status === "passed").length;
  const failedStages = stages.filter((s) => s.status === "failed").length;
  const totalFaults = faultEvents.length;
  const criticalFaults = faultEvents.filter((e) => e.severity === "critical").length;

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Grid matrix overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Radial glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-emerald-500/4 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[300px] bg-red-500/3 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">

        {/* ── Page Header ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <motion.div variants={fadeIn} className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-red-500/30 bg-red-500/5">
              <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span className="text-[10px] font-mono text-red-400 tracking-widest uppercase">
                Chaos Engineering Active
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/60">
              <Shield className="w-3 h-3 text-zinc-500" />
              <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">
                Pipeline Gate v3.2
              </span>
            </div>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl md:text-5xl font-mono font-bold tracking-tight text-zinc-100"
          >
            Chaos Engineering
            <span className="block text-emerald-400 mt-1">Pipeline Gate</span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-zinc-400 font-mono text-sm leading-relaxed max-w-2xl"
          >
            Production-grade chaos engineering controls for {CANDIDATE_NAME} at {CANDIDATE_COMPANY}.
            Inject network faults, CPU starvation, and memory pressure while observing real-time
            pipeline gate behavior across all quality stages.
          </motion.p>
        </motion.div>

        {/* ── Stat Cards ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <StatCard
            label="System Health"
            value={`${systemHealth.toFixed(1)}%`}
            sub="Real-time composite"
            accent="text-emerald-400"
          />
          <StatCard
            label="Stages Passed"
            value={String(passedStages)}
            sub={`of ${stages.length} total`}
            accent="text-emerald-400"
          />
          <StatCard
            label="Fault Events"
            value={String(totalFaults)}
            sub={`${criticalFaults} critical`}
            accent="text-red-400"
          />
          <StatCard
            label="Chaos Intensity"
            value={`${Math.round((chaosParams.packetLoss + chaosParams.cpuStarvation) / 2)}%`}
            sub="Composite pressure"
            accent="text-amber-400"
          />
        </motion.div>

        {/* ── ConveyorPipeline ── */}
        <motion.section
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-sm p-6 space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-8px_rgba(0,0,0,0.5)]"
        >
          <div className="flex items-center gap-3 pb-2 border-b border-zinc-800/60">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <GitBranch className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-mono font-bold text-zinc-200 tracking-wide">
                Conveyor Pipeline
              </h2>
              <p className="text-[11px] font-mono text-zinc-600">
                DevOps gate timeline with chaos-influenced failure probability
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              {isRunning && (
                <motion.div
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400"
                >
                  <Activity className="w-3 h-3" />
                  EXECUTING
                </motion.div>
              )}
            </div>
          </div>

          <ConveyorPipeline
            stages={stages}
            isRunning={isRunning}
            onRun={handleRunPipeline}
            onReset={handleReset}
            systemHealth={systemHealth}
          />
        </motion.section>

        {/* ── Chaos Controls + Fault Log ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ChaosControlPanel */}
          <motion.section
            variants={slideUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-sm p-6 shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-8px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-zinc-800/60 mb-6">
              <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                <Zap className="w-4 h-4 text-red-400" />
              </div>
              <div>
                <h2 className="text-base font-mono font-bold text-zinc-200 tracking-wide">
                  Chaos Control Panel
                </h2>
                <p className="text-[11px] font-mono text-zinc-600">
                  Inject faults and observe system resilience
                </p>
              </div>
            </div>

            <ChaosControlPanel
              params={chaosParams}
              onParamChange={handleParamChange}
              onTriggerChaos={handleTriggerChaos}
              onInjectFault={handleInjectFault}
              systemHealth={systemHealth}
            />
          </motion.section>

          {/* Fault Event Log */}
          <motion.section
            variants={slideUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-sm p-6 shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-8px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-zinc-800/60 mb-6">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                <Terminal className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h2 className="text-base font-mono font-bold text-zinc-200 tracking-wide">
                  Live Fault Event Log
                </h2>
                <p className="text-[11px] font-mono text-zinc-600">
                  Real-time fault injection telemetry stream
                </p>
              </div>
            </div>

            <FaultEventLog events={faultEvents} />
          </motion.section>
        </div>

        {/* ── Resilience Metrics ── */}
        <motion.section
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-sm p-6 shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-8px_rgba(0,0,0,0.5)]"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-zinc-800/60 mb-6">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-mono font-bold text-zinc-200 tracking-wide">
                Resilience Engineering Metrics
              </h2>
              <p className="text-[11px] font-mono text-zinc-600">
                Baseline performance benchmarks from production chaos experiments
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* MTTR */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-zinc-500 tracking-widest uppercase">
                Mean Time to Recovery
              </div>
              <div className="space-y-2">
                {[
                  { label: "Network Partition", value: 42, unit: "s", color: "bg-blue-500" },
                  { label: "CPU Starvation", value: 67, unit: "s", color: "bg-amber-500" },
                  { label: "Memory Pressure", value: 31, unit: "s", color: "bg-emerald-500" },
                  { label: "DNS Chaos", value: 89, unit: "s", color: "bg-red-500" },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-zinc-500">{item.label}</span>
                      <span className="text-zinc-300">{item.value}{item.unit}</span>
                    </div>
                    <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${item.color}`}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(item.value / 100) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Circuit Breaker Stats */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-zinc-500 tracking-widest uppercase">
                Circuit Breaker Events
              </div>
              <div className="space-y-2">
                {[
                  { label: "Trips (30d)", value: "14", trend: "down", color: "text-emerald-400" },
                  { label: "Half-Open Probes", value: "38", trend: "stable", color: "text-zinc-400" },
                  { label: "Successful Resets", value: "12", trend: "up", color: "text-emerald-400" },
                  { label: "Cascading Failures", value: "2", trend: "down", color: "text-emerald-400" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/60">
                    <span className="text-[11px] font-mono text-zinc-500">{item.label}</span>
                    <span className={`text-sm font-mono font-bold ${item.color}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* SLO Compliance */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-zinc-500 tracking-widest uppercase">
                SLO Compliance Under Chaos
              </div>
              <div className="space-y-3">
                {[
                  { label: "Availability", target: 99.9, actual: 99.7 },
                  { label: "P99 Latency", target: 200, actual: 187, unit: "ms" },
                  { label: "Error Rate", target: 0.1, actual: 0.08, unit: "%" },
                ].map((item) => {
                  const pct = Math.min(100, (item.actual / item.target) * 100);
                  return (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className="text-zinc-500">{item.label}</span>
                        <span className="text-emerald-400">
                          {item.actual}{item.unit ?? "%"} / {item.target}{item.unit ?? "%"}
                        </span>
                      </div>
                      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-[11px] font-mono text-emerald-400 font-bold">
                    All SLOs within tolerance
                  </span>
                </div>
                <p className="text-[10px] font-mono text-zinc-500 mt-1 leading-relaxed">
                  System maintained resilience across 47 chaos experiments in the last 30 days.
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ── Chaos Experiment History ── */}
        <motion.section
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-sm p-6 shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-8px_rgba(0,0,0,0.5)]"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-zinc-800/60 mb-6">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center">
              <Clock className="w-4 h-4 text-zinc-400" />
            </div>
            <div>
              <h2 className="text-base font-mono font-bold text-zinc-200 tracking-wide">
                Experiment History
              </h2>
              <p className="text-[11px] font-mono text-zinc-600">
                Recent chaos engineering runs and outcomes
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-[11px] font-mono">
              <thead>
                <tr className="border-b border-zinc-800/60">
                  {["Experiment", "Type", "Duration", "Blast Radius", "Outcome", "MTTR"].map((h) => (
                    <th key={h} className="text-left text-zinc-600 tracking-widest uppercase pb-3 pr-4">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40">
                {[
                  {
                    name: "Network Partition v2",
                    type: "Network",
                    duration: "15m",
                    blast: "API Gateway",
                    outcome: "passed",
                    mttr: "42s",
                  },
                  {
                    name: "CPU Starvation Burst",
                    type: "Compute",
                    duration: "8m",
                    blast: "Worker Nodes",
                    outcome: "passed",
                    mttr: "67s",
                  },
                  {
                    name: "DNS Resolution Failure",
                    type: "Network",
                    duration: "5m",
                    blast: "External Deps",
                    outcome: "degraded",
                    mttr: "89s",
                  },
                  {
                    name: "Memory Pressure Spike",
                    type: "Memory",
                    duration: "12m",
                    blast: "DB Pool",
                    outcome: "passed",
                    mttr: "31s",
                  },
                  {
                    name: "Cascading Timeout",
                    type: "Latency",
                    duration: "20m",
                    blast: "Full Stack",
                    outcome: "failed",
                    mttr: "4m 12s",
                  },
                  {
                    name: "Disk I/O Saturation",
                    type: "Storage",
                    duration: "10m",
                    blast: "Log Writers",
                    outcome: "passed",
                    mttr: "28s",
                  },
                ].map((row, i) => (
                  <motion.tr
                    key={row.name}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06, duration: 0.4 }}
                    className="hover:bg-zinc-800/20 transition-colors duration-150"
                  >
                    <td className="py-3 pr-4 text-zinc-300 font-bold">{row.name}</td>
                    <td className="py-3 pr-4 text-zinc-500">{row.type}</td>
                    <td className="py-3 pr-4 text-zinc-500">{row.duration}</td>
                    <td className="py-3 pr-4 text-zinc-500">{row.blast}</td>
                    <td className="py-3 pr-4">
                      <span className={`px-2 py-0.5 rounded text-[9px] tracking-widest uppercase font-bold ${
                        row.outcome === "passed"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          : row.outcome === "degraded"
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                          : "bg-red-500/10 text-red-400 border border-red-500/30"
                      }`}>
                        {row.outcome}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-zinc-400">{row.mttr}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* ── Footer note ── */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex items-center justify-center gap-3 py-4"
        >
          <div className="h-px flex-1 bg-zinc-800/60" />
          <span className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase">
            Chaos Engineering by {CANDIDATE_NAME} — {CANDIDATE_COMPANY}
          </span>
          <div className="h-px flex-1 bg-zinc-800/60" />
        </motion.div>
      </div>
    </main>
  );
}