"use client";

import { useState, useEffect, useRef, useCallback, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Square, Download, Filter, CheckCircle, XCircle, Clock, Zap, Activity, Terminal, GitBranch, Layers, AlertTriangle, Circle, ChevronRight, RotateCcw } from 'lucide-react';
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
  springScale,
} from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_ROLE, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Types ───────────────────────────────────────────────────────────────────

type NodeStatus = "idle" | "executing" | "passed" | "failed";
type LogLevel = "INFO" | "PASS" | "FAIL" | "WARN" | "PERF" | "DEBUG";
type FilterStatus = "all" | "passed" | "failed" | "executing";

interface TestNode {
  id: string;
  name: string;
  suite: string;
  status: NodeStatus;
  duration: number;
  lastRun: string;
  strand: 0 | 1;
  index: number;
}

interface LogLine {
  id: number;
  timestamp: string;
  level: LogLevel;
  payload: string;
}

interface MetricCard {
  label: string;
  value: string;
  sub: string;
  color: string;
  icon: React.ReactNode;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const INITIAL_TESTS: TestNode[] = [
  { id: "t01", name: "veridat.auth.login_valid", suite: "Auth", status: "passed", duration: 342, lastRun: "12s ago", strand: 0, index: 0 },
  { id: "t02", name: "veridat.auth.otp_verify", suite: "Auth", status: "passed", duration: 289, lastRun: "18s ago", strand: 1, index: 1 },
  { id: "t03", name: "veridat.auth.session_rbac", suite: "Auth", status: "executing", duration: 0, lastRun: "now", strand: 0, index: 2 },
  { id: "t04", name: "veridat.upload.large_file", suite: "Upload", status: "passed", duration: 1204, lastRun: "1m ago", strand: 1, index: 3 },
  { id: "t05", name: "veridat.upload.folder_handle", suite: "Upload", status: "passed", duration: 892, lastRun: "2m ago", strand: 0, index: 4 },
  { id: "t06", name: "veridat.upload.cloud_gdrive", suite: "Upload", status: "executing", duration: 0, lastRun: "now", strand: 1, index: 5 },
  { id: "t07", name: "veridat.upload.malware_scan", suite: "Upload", status: "failed", duration: 3201, lastRun: "3m ago", strand: 0, index: 6 },
  { id: "t08", name: "veridat.payment.stripe_flow", suite: "Payments", status: "passed", duration: 743, lastRun: "4m ago", strand: 1, index: 7 },
  { id: "t09", name: "veridat.payment.kyc_onboard", suite: "Payments", status: "passed", duration: 1102, lastRun: "5m ago", strand: 0, index: 8 },
  { id: "t10", name: "veridat.payment.refund_flow", suite: "Payments", status: "idle", duration: 0, lastRun: "—", strand: 1, index: 9 },
  { id: "t11", name: "veridat.marketplace.search", suite: "Marketplace", status: "passed", duration: 267, lastRun: "6m ago", strand: 0, index: 10 },
  { id: "t12", name: "veridat.marketplace.seller_onboard", suite: "Marketplace", status: "passed", duration: 512, lastRun: "7m ago", strand: 1, index: 11 },
  { id: "t13", name: "veridat.marketplace.buyer_flow", suite: "Marketplace", status: "executing", duration: 0, lastRun: "now", strand: 0, index: 12 },
  { id: "t14", name: "veridat.chat.realtime_msg", suite: "Chat", status: "passed", duration: 401, lastRun: "8m ago", strand: 1, index: 13 },
  { id: "t15", name: "veridat.chat.msg_ordering", suite: "Chat", status: "failed", duration: 2001, lastRun: "9m ago", strand: 0, index: 14 },
  { id: "t16", name: "veridat.admin.user_manage", suite: "Admin", status: "passed", duration: 334, lastRun: "10m ago", strand: 1, index: 15 },
  { id: "t17", name: "veridat.admin.validation_rules", suite: "Admin", status: "idle", duration: 0, lastRun: "—", strand: 0, index: 16 },
  { id: "t18", name: "veridat.security.encryption", suite: "Security", status: "passed", duration: 678, lastRun: "11m ago", strand: 1, index: 17 },
  { id: "t19", name: "veridat.security.download_integrity", suite: "Security", status: "passed", duration: 445, lastRun: "12m ago", strand: 0, index: 18 },
  { id: "t20", name: "veridat.api.datasets_GET", suite: "API", status: "idle", duration: 0, lastRun: "—", strand: 1, index: 19 },
];

const LOG_TEMPLATES: ((ts: string) => { level: LogLevel; payload: string })[] = [
  (ts) => ({ level: "INFO", payload: `{"ts":"${ts}","suite":"playwright","test":"veridat.auth.login_valid","action":"navigate","url":"https://veridat-demo.daticsai.com/login","status":"ok"}` }),
  (ts) => ({ level: "PASS", payload: `{"ts":"${ts}","suite":"playwright","assertion":"expect(page.locator('[data-testid=dashboard]')).toBeVisible()","elapsed_ms":${Math.floor(Math.random() * 400 + 80)},"status":"passed"}` }),
  (ts) => ({ level: "PERF", payload: `{"ts":"${ts}","suite":"jmeter","endpoint":"/api/v2/datasets","rps":${(Math.random() * 800 + 200).toFixed(1)},"p99_ms":${(Math.random() * 120 + 40).toFixed(1)},"error_rate":"${(Math.random() * 0.5).toFixed(2)}%"}` }),
  (ts) => ({ level: "INFO", payload: `{"ts":"${ts}","suite":"postman","method":"POST","path":"/api/v2/marketplace/search","body":{"query":"climate","filters":{"verified":true}},"status":200,"latency_ms":${Math.floor(Math.random() * 80 + 20)}}` }),
  (ts) => ({ level: "PASS", payload: `{"ts":"${ts}","suite":"playwright","test":"veridat.upload.large_file","step":"file_drop_zone","file":"sample_climate_data.csv","size_kb":2048,"status":"uploaded"}` }),
  (ts) => ({ level: "WARN", payload: `{"ts":"${ts}","suite":"jmeter","thread_group":"LoadTest_10k","active_threads":${Math.floor(Math.random() * 500 + 9500)},"queue_depth":${Math.floor(Math.random() * 200)},"heap_mb":${Math.floor(Math.random() * 512 + 1024)}}` }),
  (ts) => ({ level: "INFO", payload: `{"ts":"${ts}","suite":"playwright","test":"veridat.payment.stripe_flow","action":"fill","selector":"[name=card_number]","value":"4242424242424242","masked":true}` }),
  (ts) => ({ level: "PASS", payload: `{"ts":"${ts}","suite":"postman","endpoint":"/api/v2/users/me","assertion":"response.status === 200","schema_valid":true,"elapsed_ms":${Math.floor(Math.random() * 60 + 15)}}` }),
  (ts) => ({ level: "FAIL", payload: `{"ts":"${ts}","suite":"playwright","test":"veridat.upload.malware_scan","error":"TimeoutError: locator.click: Timeout 30000ms exceeded","selector":"[data-testid=scan-result]","retries":3}` }),
  (ts) => ({ level: "DEBUG", payload: `{"ts":"${ts}","suite":"playwright","test":"veridat.auth.session_rbac","action":"check_role","role":"buyer","expected":"read_only","actual":"read_only","match":true}` }),
  (ts) => ({ level: "PERF", payload: `{"ts":"${ts}","suite":"jmeter","scenario":"spike_test","vus":${Math.floor(Math.random() * 200 + 800)},"iterations":${Math.floor(Math.random() * 5000 + 10000)},"http_req_duration_p95":"${(Math.random() * 200 + 100).toFixed(1)}ms"}` }),
  (ts) => ({ level: "INFO", payload: `{"ts":"${ts}","suite":"clickup","action":"issue_created","id":"CU-${Math.floor(Math.random() * 9000 + 1000)}","title":"Chat message ordering fails under load","priority":"high","assignee":"Rao Muhammad Ali"}` }),
  (ts) => ({ level: "PASS", payload: `{"ts":"${ts}","suite":"playwright","test":"veridat.security.encryption","step":"decrypt_verify","algorithm":"AES-256-GCM","integrity":"ok","elapsed_ms":${Math.floor(Math.random() * 300 + 100)}}` }),
  (ts) => ({ level: "INFO", payload: `{"ts":"${ts}","suite":"postman","method":"GET","path":"/api/v2/marketplace","query":{"page":1,"limit":20},"status":200,"count":${Math.floor(Math.random() * 50 + 10)}}` }),
  (ts) => ({ level: "WARN", payload: `{"ts":"${ts}","suite":"playwright","test":"veridat.chat.realtime_msg","warning":"WebSocket reconnect detected","attempt":2,"delay_ms":1200}` }),
];

const LEVEL_COLORS: Record<LogLevel, string> = {
  INFO: "text-cyan-400",
  PASS: "text-emerald-400",
  FAIL: "text-red-400",
  WARN: "text-amber-400",
  PERF: "text-violet-400",
  DEBUG: "text-zinc-500",
};

const LEVEL_BG: Record<LogLevel, string> = {
  INFO: "bg-cyan-500/10 border-cyan-500/20",
  PASS: "bg-emerald-500/10 border-emerald-500/20",
  FAIL: "bg-red-500/10 border-red-500/20",
  WARN: "bg-amber-500/10 border-amber-500/20",
  PERF: "bg-violet-500/10 border-violet-500/20",
  DEBUG: "bg-zinc-800/40 border-zinc-700/20",
};

const STATUS_COLORS: Record<NodeStatus, string> = {
  idle: "bg-zinc-700 border-zinc-600",
  executing: "bg-amber-500 border-amber-400",
  passed: "bg-emerald-500 border-emerald-400",
  failed: "bg-red-500 border-red-400",
};

const STATUS_TEXT: Record<NodeStatus, string> = {
  idle: "text-zinc-400",
  executing: "text-amber-300",
  passed: "text-emerald-300",
  failed: "text-red-300",
};

function getNow(): string {
  const d = new Date();
  return [
    String(d.getHours()).padStart(2, "0"),
    String(d.getMinutes()).padStart(2, "0"),
    String(d.getSeconds()).padStart(2, "0"),
    String(d.getMilliseconds()).padStart(3, "0"),
  ].join(":");
}

// ─── Helix Node Component ─────────────────────────────────────────────────────

function HelixNode({ node, x, y }: { node: TestNode; x: number; y: number }) {
  const isExecuting = node.status === "executing";
  const color =
    node.status === "passed"
      ? "#10b981"
      : node.status === "failed"
      ? "#ef4444"
      : node.status === "executing"
      ? "#f59e0b"
      : "#52525b";

  return (
    <g transform={`translate(${x}, ${y})`}>
      {isExecuting && (
        <circle r="14" fill={color} opacity="0.2">
          <animate attributeName="r" values="10;18;10" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.3;0;0.3" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}
      <circle
        r="10"
        fill={color}
        opacity={node.status === "idle" ? 0.4 : 0.9}
        stroke={color}
        strokeWidth="1.5"
      />
      <text
        x="0"
        y="0"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="5"
        fill="white"
        fontFamily="monospace"
        opacity="0.9"
      >
        {node.name.split(".").pop()?.slice(0, 6) ?? ""}
      </text>
    </g>
  );
}

// ─── Bi-Helix Stream ──────────────────────────────────────────────────────────

function BiHelixStream({ nodes }: { nodes: TestNode[] }) {
  const SVG_W = 320;
  const NODE_SPACING = 56;
  const TOTAL_H = nodes.length * NODE_SPACING + 80;
  const CX = SVG_W / 2;
  const AMPLITUDE = 80;

  // Compute positions for each node
  const nodePositions = nodes.map((node, i) => {
    const t = (i / (nodes.length - 1)) * Math.PI * 3;
    const yBase = 40 + i * NODE_SPACING;
    const xOffset = Math.sin(t) * AMPLITUDE;
    const x = node.strand === 0 ? CX + xOffset : CX - xOffset;
    return { node, x, y: yBase };
  });

  // Pair nodes for rungs (connect strand 0 and strand 1 at same index)
  const strand0 = nodePositions.filter((n) => n.node.strand === 0);
  const strand1 = nodePositions.filter((n) => n.node.strand === 1);
  const rungs = strand0.map((s0, i) => {
    const s1 = strand1[i];
    if (!s1) return null;
    return { x1: s0.x, y1: s0.y, x2: s1.x, y2: s1.y };
  }).filter(Boolean);

  return (
    <div className="relative overflow-hidden" style={{ minHeight: 600 }}>
      {/* Scrolling container */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ maskImage: "linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)" }}
      >
        <div
          style={{
            animation: "helixScroll 18s linear infinite",
            willChange: "transform",
          }}
        >
          <svg
            width={SVG_W}
            height={TOTAL_H}
            className="mx-auto block"
            style={{ overflow: "visible" }}
          >
            {/* Strand curves */}
            <polyline
              points={strand0.map((n) => `${n.x},${n.y}`).join(" ")}
              fill="none"
              stroke="#10b981"
              strokeWidth="1.5"
              strokeOpacity="0.3"
              strokeDasharray="4 3"
            />
            <polyline
              points={strand1.map((n) => `${n.x},${n.y}`).join(" ")}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="1.5"
              strokeOpacity="0.3"
              strokeDasharray="4 3"
            />
            {/* Rungs */}
            {rungs.map((rung, i) =>
              rung ? (
                <line
                  key={i}
                  x1={rung.x1}
                  y1={rung.y1}
                  x2={rung.x2}
                  y2={rung.y2}
                  stroke="#3f3f46"
                  strokeWidth="1"
                  strokeOpacity="0.5"
                />
              ) : null
            )}
            {/* Nodes */}
            {nodePositions.map(({ node, x, y }) => (
              <HelixNode key={node.id} node={node} x={x} y={y} />
            ))}
          </svg>
        </div>
      </div>
      <style>{`
        @keyframes helixScroll {
          0% { transform: translateY(0); }
          100% { transform: translateY(-${NODE_SPACING * 10}px); }
        }
      `}</style>
    </div>
  );
}

// ─── Advanced Terminal ────────────────────────────────────────────────────────

function AdvancedTerminal() {
  const [lines, setLines] = useState<LogLine[]>([]);
  const [paused, setPaused] = useState(false);
  const [lineCounter, setLineCounter] = useState(0);
  const logEndRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef(0);

  const addLine = useCallback(() => {
    const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
    const ts = getNow();
    const { level, payload } = template(ts);
    const id = ++counterRef.current;
    setLines((prev) => {
      const next = [...prev, { id, timestamp: ts, level, payload }];
      return next.length > 300 ? next.slice(-300) : next;
    });
    setLineCounter(id);
  }, []);

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(addLine, 800);
    return () => clearInterval(interval);
  }, [paused, addLine]);

  useEffect(() => {
    if (!paused) {
      logEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [lines, paused]);

  const handleClear = () => {
    setLines([]);
    counterRef.current = 0;
    setLineCounter(0);
  };

  return (
    <div className="rounded-xl border border-zinc-800 overflow-hidden bg-black/90">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/80">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="font-mono text-xs text-zinc-400 ml-2 tracking-widest uppercase">
            ADVANCED TERMINAL — LIVE STREAM
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-zinc-600">
            {lineCounter} lines
          </span>
          <button
            onClick={() => setPaused((p) => !p)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 transition-colors text-xs font-mono text-zinc-300"
          >
            {paused ? (
              <><Play className="w-3 h-3 text-emerald-400" /> Resume</>
            ) : (
              <><Pause className="w-3 h-3 text-amber-400" /> Pause</>
            )}
          </button>
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 transition-colors text-xs font-mono text-zinc-300"
          >
            <RotateCcw className="w-3 h-3" /> Clear
          </button>
          <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 transition-colors text-xs font-mono text-zinc-300">
            <Download className="w-3 h-3" /> Export
          </button>
        </div>
      </div>

      {/* Log area */}
      <div className="max-h-[400px] overflow-y-auto p-3 space-y-0.5 font-mono text-xs">
        {lines.length === 0 && (
          <div className="text-zinc-600 py-8 text-center">Waiting for log stream...</div>
        )}
        {lines.map((line) => (
          <div
            key={line.id}
            className={`flex gap-2 items-start px-2 py-0.5 rounded border ${LEVEL_BG[line.level]} transition-all duration-200`}
          >
            <span className="text-zinc-600 shrink-0 select-none">{line.timestamp}</span>
            <span className={`shrink-0 font-bold w-10 ${LEVEL_COLORS[line.level]}`}>
              {line.level}
            </span>
            <span className="text-zinc-300 break-all leading-relaxed">{line.payload}</span>
          </div>
        ))}
        <div ref={logEndRef} />
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-4 py-1.5 border-t border-zinc-800 bg-zinc-900/60">
        <div className="flex items-center gap-3">
          <div className={`w-1.5 h-1.5 rounded-full ${paused ? "bg-amber-400" : "bg-emerald-400 animate-pulse"}`} />
          <span className="font-mono text-xs text-zinc-500">
            {paused ? "PAUSED" : "STREAMING"}
          </span>
        </div>
        <div className="flex gap-4">
          {(["INFO", "PASS", "FAIL", "WARN", "PERF", "DEBUG"] as LogLevel[]).map((lvl) => (
            <span key={lvl} className={`font-mono text-xs ${LEVEL_COLORS[lvl]}`}>
              {lvl}: {lines.filter((l) => l.level === lvl).length}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Pause icon (not in lucide bundle used above) ─────────────────────────────

function Pause({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AutomationPage() {
  const [tests, setTests] = useState<TestNode[]>(INITIAL_TESTS);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [totalLines] = useState(0);

  // Cycle node statuses over time
  useEffect(() => {
    const interval = setInterval(() => {
      setTests((prev) =>
        prev.map((t) => {
          if (Math.random() > 0.85) {
            const roll = Math.random();
            let next: NodeStatus;
            if (t.status === "executing") {
              next = roll > 0.3 ? "passed" : "failed";
            } else if (t.status === "idle") {
              next = "executing";
            } else {
              next = roll > 0.7 ? "executing" : t.status;
            }
            return {
              ...t,
              status: next,
              duration: next === "passed" || next === "failed" ? Math.floor(Math.random() * 2000 + 200) : 0,
              lastRun: next === "executing" ? "now" : `${Math.floor(Math.random() * 10 + 1)}s ago`,
            };
          }
          return t;
        })
      );
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  const passed = tests.filter((t) => t.status === "passed").length;
  const failed = tests.filter((t) => t.status === "failed").length;
  const executing = tests.filter((t) => t.status === "executing").length;
  const total = tests.length;
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : "0.0";
  const avgDuration =
    tests.filter((t) => t.duration > 0).length > 0
      ? Math.round(
          tests.filter((t) => t.duration > 0).reduce((s, t) => s + t.duration, 0) /
            tests.filter((t) => t.duration > 0).length
        )
      : 0;
  const flakinessRate = ((failed / total) * 100).toFixed(1);

  const filteredTests = tests.filter((t) => {
    if (filter === "all") return true;
    if (filter === "executing") return t.status === "executing";
    return t.status === filter;
  });

  const metrics: MetricCard[] = [
    {
      label: "Total Scenarios",
      value: String(total),
      sub: `${executing} executing`,
      color: "text-cyan-400",
      icon: <Layers className="w-5 h-5 text-cyan-400" />,
    },
    {
      label: "Pass Rate",
      value: `${passRate}%`,
      sub: `${passed} passed`,
      color: "text-emerald-400",
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />,
    },
    {
      label: "Avg Duration",
      value: `${avgDuration}ms`,
      sub: "per test case",
      color: "text-amber-400",
      icon: <Clock className="w-5 h-5 text-amber-400" />,
    },
    {
      label: "Flakiness Rate",
      value: `${flakinessRate}%`,
      sub: `${failed} failed`,
      color: "text-red-400",
      icon: <AlertTriangle className="w-5 h-5 text-red-400" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">

        {/* ── Section 1: Page Header ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mb-12"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Live Suite
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/30 bg-amber-500/10">
              <Activity className="w-3 h-3 text-amber-400" />
              <span className="text-xs font-mono text-amber-400">{executing} executing</span>
            </div>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl font-bold tracking-tight mb-3"
          >
            <span className="text-white">High-Throughput</span>{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Automation Suite
            </span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-zinc-400 font-mono text-sm max-w-2xl mb-6">
            Real-time Playwright E2E orchestration for Veridat Data Marketplace — covering auth,
            upload, payments, marketplace, chat, admin, and security flows.
          </motion.p>

          {/* Live stats bar */}
          <motion.div
            variants={fadeInUp}
            className="flex flex-wrap gap-4 items-center font-mono text-sm"
          >
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-zinc-500" />
              <span className="text-zinc-400">Total:</span>
              <span className="text-white font-bold">{total}</span>
            </div>
            <div className="w-px h-4 bg-zinc-700" />
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span className="text-zinc-400">Passed:</span>
              <span className="text-emerald-400 font-bold">{passed}</span>
            </div>
            <div className="w-px h-4 bg-zinc-700" />
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-400" />
              <span className="text-zinc-400">Failed:</span>
              <span className="text-red-400 font-bold">{failed}</span>
            </div>
            <div className="w-px h-4 bg-zinc-700" />
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-zinc-400">Executing:</span>
              <span className="text-amber-400 font-bold">{executing}</span>
            </div>
          </motion.div>
        </motion.div>

        {/* ── Section 2 + 3: Helix + Terminal ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10"
        >
          {/* Bi-Helix Stream */}
          <motion.div
            variants={slideInLeft}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-sm text-white font-semibold tracking-wide">
                  BI-HELIX STREAM
                </span>
              </div>
              {/* Legend */}
              <div className="flex items-center gap-3 text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-zinc-400">Executing</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-zinc-400">Passed</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="text-zinc-400">Failed</span>
                </div>
              </div>
            </div>
            <div className="p-4" style={{ minHeight: 600 }}>
              <BiHelixStream nodes={tests} />
            </div>
          </motion.div>

          {/* Advanced Terminal */}
          <motion.div variants={slideInRight} className="flex flex-col gap-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-4">
              <div className="flex items-center gap-2 mb-3">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span className="font-mono text-sm text-white font-semibold tracking-wide">
                  ADVANCED TERMINAL
                </span>
              </div>
              <AdvancedTerminal />
            </div>
          </motion.div>
        </motion.div>

        {/* ── Section 4: Suite Metrics ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mb-10"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-lg font-mono font-semibold text-zinc-300 mb-4 tracking-widest uppercase"
          >
            Suite Metrics
          </motion.h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((m, i) => (
              <motion.div
                key={m.label}
                variants={springScale}
                className="rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  {m.icon}
                  <span className="text-xs font-mono text-zinc-600 uppercase tracking-widest">
                    {m.label}
                  </span>
                </div>
                <div>
                  <div className={`text-3xl font-bold font-mono ${m.color}`}>{m.value}</div>
                  <div className="text-xs text-zinc-500 font-mono mt-1">{m.sub}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Section 5: Test Case Table ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          <motion.div
            variants={fadeInUp}
            className="flex items-center justify-between mb-4"
          >
            <h2 className="text-lg font-mono font-semibold text-zinc-300 tracking-widest uppercase">
              Test Case Registry
            </h2>
            {/* Filter buttons */}
            <div className="flex items-center gap-2">
              {(["all", "passed", "failed", "executing"] as FilterStatus[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono border transition-all duration-200 ${
                    filter === f
                      ? f === "passed"
                        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                        : f === "failed"
                        ? "bg-red-500/20 border-red-500/50 text-red-400"
                        : f === "executing"
                        ? "bg-amber-500/20 border-amber-500/50 text-amber-400"
                        : "bg-zinc-700 border-zinc-600 text-white"
                      : "bg-transparent border-zinc-700 text-zinc-500 hover:border-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                  {f !== "all" && (
                    <span className="ml-1.5 opacity-70">
                      ({tests.filter((t) => (f === "executing" ? t.status === "executing" : t.status === f)).length})
                    </span>
                  )}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={fadeIn}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-mono">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/80">
                    <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-widest font-semibold">
                      Test Name
                    </th>
                    <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-widest font-semibold">
                      Suite
                    </th>
                    <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-widest font-semibold">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-widest font-semibold">
                      Duration
                    </th>
                    <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-widest font-semibold">
                      Last Run
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence mode="popLayout">
                    {filteredTests.map((test, i) => (
                      <motion.tr
                        key={test.id}
                        layout
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ type: "spring", stiffness: 100, damping: 15, delay: i * 0.02 }}
                        className="border-b border-zinc-800/60 hover:bg-zinc-800/30 transition-colors duration-150"
                      >
                        <td className="px-4 py-3">
                          <span className="text-zinc-200 text-xs">{test.name}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs">
                            {test.suite}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                test.status === "passed"
                                  ? "bg-emerald-400"
                                  : test.status === "failed"
                                  ? "bg-red-400"
                                  : test.status === "executing"
                                  ? "bg-amber-400 animate-pulse"
                                  : "bg-zinc-600"
                              }`}
                            />
                            <span
                              className={`text-xs capitalize ${
                                test.status === "passed"
                                  ? "text-emerald-400"
                                  : test.status === "failed"
                                  ? "text-red-400"
                                  : test.status === "executing"
                                  ? "text-amber-400"
                                  : "text-zinc-500"
                              }`}
                            >
                              {test.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-zinc-400 text-xs">
                            {test.duration > 0 ? `${test.duration}ms` : "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-zinc-500 text-xs">{test.lastRun}</span>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
              {filteredTests.length === 0 && (
                <div className="py-12 text-center text-zinc-600 font-mono text-sm">
                  No tests match the current filter.
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Footer note */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10 pt-6 border-t border-zinc-800/60 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-xs text-zinc-500">
              Playwright E2E · Veridat Data Marketplace · {CANDIDATE_NAME} @ {CANDIDATE_COMPANY}
            </span>
          </div>
          <span className="font-mono text-xs text-zinc-600">
            {CANDIDATE_ROLE}
          </span>
        </motion.div>
      </div>
    </div>
  );
}
