"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Play, Square, RotateCcw, Terminal, Activity, CheckCircle, XCircle, Clock, Zap, GitBranch, Layers, ChevronRight, Circle, AlertTriangle, Download, Filter, Search, ArrowUpRight, Cpu, MemoryStick, Wifi } from 'lucide-react';
import { fadeInUp, fadeIn, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_ROLE, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Types ───────────────────────────────────────────────────────────────────

type TestStatus = "idle" | "executing" | "passed" | "failed";
type LogLevel = "info" | "success" | "error" | "warn" | "debug";

interface TestNode {
  id: string;
  name: string;
  suite: string;
  status: TestStatus;
  duration: number;
  angle: number;
  strand: 0 | 1;
  index: number;
}

interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
}

interface SuiteMetric {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  icon: React.ReactNode;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const INITIAL_TESTS: TestNode[] = [
  { id: "t01", name: "auth.login.valid_credentials", suite: "Auth", status: "passed", duration: 342, angle: 0, strand: 0, index: 0 },
  { id: "t02", name: "auth.login.invalid_password", suite: "Auth", status: "passed", duration: 289, angle: 30, strand: 1, index: 1 },
  { id: "t03", name: "auth.logout.session_clear", suite: "Auth", status: "executing", duration: 0, angle: 60, strand: 0, index: 2 },
  { id: "t04", name: "dashboard.widgets.load", suite: "Dashboard", status: "passed", duration: 512, angle: 90, strand: 1, index: 3 },
  { id: "t05", name: "dashboard.filters.apply", suite: "Dashboard", status: "passed", duration: 401, angle: 120, strand: 0, index: 4 },
  { id: "t06", name: "api.users.GET_list", suite: "API", status: "passed", duration: 198, angle: 150, strand: 1, index: 5 },
  { id: "t07", name: "api.users.POST_create", suite: "API", status: "failed", duration: 1204, angle: 180, strand: 0, index: 6 },
  { id: "t08", name: "api.users.PUT_update", suite: "API", status: "executing", duration: 0, angle: 210, strand: 1, index: 7 },
  { id: "t09", name: "api.users.DELETE_remove", suite: "API", status: "idle", duration: 0, angle: 240, strand: 0, index: 8 },
  { id: "t10", name: "payments.checkout.flow", suite: "Payments", status: "passed", duration: 892, angle: 270, strand: 1, index: 9 },
  { id: "t11", name: "payments.refund.process", suite: "Payments", status: "passed", duration: 743, angle: 300, strand: 0, index: 10 },
  { id: "t12", name: "payments.webhook.receive", suite: "Payments", status: "idle", duration: 0, angle: 330, strand: 1, index: 11 },
  { id: "t13", name: "search.fulltext.query", suite: "Search", status: "passed", duration: 267, angle: 15, strand: 0, index: 12 },
  { id: "t14", name: "search.filters.combine", suite: "Search", status: "passed", duration: 334, angle: 45, strand: 1, index: 13 },
  { id: "t15", name: "search.pagination.navigate", suite: "Search", status: "executing", duration: 0, angle: 75, strand: 0, index: 14 },
  { id: "t16", name: "notifications.email.send", suite: "Notifications", status: "passed", duration: 1102, angle: 105, strand: 1, index: 15 },
  { id: "t17", name: "notifications.push.deliver", suite: "Notifications", status: "failed", duration: 2001, angle: 135, strand: 0, index: 16 },
  { id: "t18", name: "reports.generate.pdf", suite: "Reports", status: "idle", duration: 0, angle: 165, strand: 1, index: 17 },
  { id: "t19", name: "reports.export.csv", suite: "Reports", status: "idle", duration: 0, angle: 195, strand: 0, index: 18 },
  { id: "t20", name: "settings.profile.update", suite: "Settings", status: "passed", duration: 445, angle: 225, strand: 1, index: 19 },
];

const INITIAL_LOGS: LogEntry[] = [
  { id: "l01", timestamp: "14:32:01.042", level: "info", message: "Playwright runner initialized — 4 workers spawned" },
  { id: "l02", timestamp: "14:32:01.118", level: "info", message: "Loading test configuration from playwright.config.ts" },
  { id: "l03", timestamp: "14:32:01.334", level: "debug", message: "Browser: chromium v120.0.6099.109 — headless mode" },
  { id: "l04", timestamp: "14:32:02.001", level: "success", message: "✓ auth.login.valid_credentials [342ms]" },
  { id: "l05", timestamp: "14:32:02.290", level: "success", message: "✓ auth.login.invalid_password [289ms]" },
  { id: "l06", timestamp: "14:32:02.512", level: "success", message: "✓ dashboard.widgets.load [512ms]" },
  { id: "l07", timestamp: "14:32:02.913", level: "success", message: "✓ dashboard.filters.apply [401ms]" },
  { id: "l08", timestamp: "14:32:03.111", level: "success", message: "✓ api.users.GET_list [198ms]" },
  { id: "l09", timestamp: "14:32:03.315", level: "error", message: "✗ api.users.POST_create — AssertionError: expected 201 but got 422" },
  { id: "l10", timestamp: "14:32:03.316", level: "debug", message: "  Response body: {\"error\":\"validation_failed\",\"field\":\"email\"}" },
  { id: "l11", timestamp: "14:32:03.890", level: "success", message: "✓ payments.checkout.flow [892ms]" },
  { id: "l12", timestamp: "14:32:04.633", level: "success", message: "✓ payments.refund.process [743ms]" },
  { id: "l13", timestamp: "14:32:04.900", level: "warn", message: "⚠ notifications.push.deliver — timeout after 2000ms" },
  { id: "l14", timestamp: "14:32:05.001", level: "error", message: "✗ notifications.push.deliver — TimeoutError: locator.click exceeded 2000ms" },
  { id: "l15", timestamp: "14:32:05.446", level: "success", message: "✓ settings.profile.update [445ms]" },
  { id: "l16", timestamp: "14:32:05.713", level: "info", message: "Running parallel batch: search suite (3 tests)" },
];

const SUITE_METRICS: SuiteMetric[] = [
  { label: "Total Tests", value: "412", delta: "+28 this run", positive: true, icon: <Layers className="w-4 h-4" /> },
  { label: "Pass Rate", value: "96.8%", delta: "+1.2% vs last", positive: true, icon: <CheckCircle className="w-4 h-4" /> },
  { label: "Avg Duration", value: "487ms", delta: "-63ms vs last", positive: true, icon: <Clock className="w-4 h-4" /> },
  { label: "Flakiness Index", value: "0.4%", delta: "-0.1% vs last", positive: true, icon: <Activity className="w-4 h-4" /> },
  { label: "Parallel Workers", value: "4", delta: "Chromium + Firefox", positive: true, icon: <Cpu className="w-4 h-4" /> },
  { label: "Coverage", value: "98.7%", delta: "+0.3% vs last", positive: true, icon: <GitBranch className="w-4 h-4" /> },
];

const AUTOMATION_SUITES = [
  { name: "Auth Suite", tests: 12, passed: 11, failed: 1, duration: "4.2s", framework: "Playwright", status: "passing" },
  { name: "API Suite", tests: 48, passed: 46, failed: 2, duration: "12.8s", framework: "REST Assured", status: "failing" },
  { name: "Dashboard Suite", tests: 34, passed: 34, failed: 0, duration: "18.4s", framework: "Playwright", status: "passing" },
  { name: "Payments Suite", tests: 28, passed: 27, failed: 1, duration: "9.1s", framework: "Cypress", status: "failing" },
  { name: "Search Suite", tests: 22, passed: 22, failed: 0, duration: "6.7s", framework: "Playwright", status: "passing" },
  { name: "Notifications Suite", tests: 16, passed: 14, failed: 2, duration: "8.3s", framework: "Playwright", status: "failing" },
  { name: "Reports Suite", tests: 19, passed: 19, failed: 0, duration: "11.2s", framework: "Selenium", status: "passing" },
  { name: "Settings Suite", tests: 24, passed: 24, failed: 0, duration: "7.9s", framework: "Playwright", status: "passing" },
];

// ─── Helix Math ───────────────────────────────────────────────────────────────

function getHelixPosition(index: number, strand: 0 | 1, totalNodes: number, tick: number) {
  const t = (index / totalNodes) * Math.PI * 4 + tick * 0.02;
  const offset = strand === 1 ? Math.PI : 0;
  const x = Math.cos(t + offset) * 120;
  const y = (index / totalNodes) * 480 - 240;
  const z = Math.sin(t + offset) * 40;
  const scale = 0.7 + (z + 40) / 80 * 0.6;
  return { x, y, z, scale };
}

// ─── Status Colors ────────────────────────────────────────────────────────────

function statusColor(status: TestStatus) {
  switch (status) {
    case "passed": return { bg: "bg-emerald-500", border: "border-emerald-400", text: "text-emerald-400", glow: "shadow-[0_0_12px_rgba(16,185,129,0.8)]" };
    case "failed": return { bg: "bg-red-500", border: "border-red-400", text: "text-red-400", glow: "shadow-[0_0_12px_rgba(239,68,68,0.8)]" };
    case "executing": return { bg: "bg-amber-400", border: "border-amber-300", text: "text-amber-400", glow: "shadow-[0_0_12px_rgba(251,191,36,0.8)]" };
    default: return { bg: "bg-zinc-600", border: "border-zinc-500", text: "text-zinc-500", glow: "" };
  }
}

function logColor(level: LogLevel) {
  switch (level) {
    case "success": return "text-emerald-400";
    case "error": return "text-red-400";
    case "warn": return "text-amber-400";
    case "debug": return "text-zinc-500";
    default: return "text-zinc-300";
  }
}

// ─── Variants ─────────────────────────────────────────────────────────────────

const nodeVariant: Variants = {
  hidden: { opacity: 0, scale: 0 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } },
};

const terminalLine: Variants = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: "easeOut" } },
};

// ─── BiHelixStream Component ──────────────────────────────────────────────────

function BiHelixStream({ tests, tick }: { tests: TestNode[]; tick: number }) {
  const sorted = [...tests].sort((a, b) => a.index - b.index);

  return (
    <div className="relative w-full h-[520px] overflow-hidden flex items-center justify-center">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-radial from-emerald-500/5 via-transparent to-transparent" />

      {/* Helix backbone lines */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 520" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="helixGrad0" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#10b981" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="helixGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#6366f1" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {sorted.map((node, i) => {
          if (i === sorted.length - 1) return null;
          const curr = getHelixPosition(i, node.strand, sorted.length, tick);
          const next = getHelixPosition(i + 1, sorted[i + 1].strand, sorted.length, tick);
          const cx = 150 + curr.x * 0.5;
          const cy = 260 + curr.y * 0.5;
          const nx = 150 + next.x * 0.5;
          const ny = 260 + next.y * 0.5;
          const col = node.strand === 0 ? "#10b981" : "#6366f1";
          return (
            <line
              key={`line-${node.id}`}
              x1={cx} y1={cy} x2={nx} y2={ny}
              stroke={col}
              strokeOpacity={0.25}
              strokeWidth={1}
            />
          );
        })}
        {/* Cross-strand rungs */}
        {sorted.filter((_, i) => i % 2 === 0 && i < sorted.length - 1).map((node, i) => {
          const idx = i * 2;
          const p0 = getHelixPosition(idx, 0, sorted.length, tick);
          const p1 = getHelixPosition(idx, 1, sorted.length, tick);
          const x0 = 150 + p0.x * 0.5;
          const y0 = 260 + p0.y * 0.5;
          const x1 = 150 + p1.x * 0.5;
          const y1 = 260 + p1.y * 0.5;
          return (
            <line
              key={`rung-${node.id}`}
              x1={x0} y1={y0} x2={x1} y2={y1}
              stroke="#ffffff"
              strokeOpacity={0.06}
              strokeWidth={0.5}
              strokeDasharray="2 4"
            />
          );
        })}
      </svg>

      {/* Test nodes */}
      <div className="absolute inset-0 flex items-center justify-center">
        {sorted.map((node, i) => {
          const pos = getHelixPosition(i, node.strand, sorted.length, tick);
          const colors = statusColor(node.status);
          const cx = 50 + (pos.x * 0.5 + 120) / 240 * 100;
          const cy = 50 + (pos.y * 0.5 + 240) / 480 * 100;
          const size = Math.max(6, 10 * pos.scale);

          return (
            <motion.div
              key={node.id}
              variants={nodeVariant}
              initial="hidden"
              animate="visible"
              className="absolute group cursor-pointer"
              style={{
                left: `${cx}%`,
                top: `${cy}%`,
                transform: "translate(-50%, -50%)",
                zIndex: Math.round(pos.z + 50),
              }}
              whileHover={{ scale: 1.4 }}
            >
              <div
                className={`rounded-full ${colors.bg} ${node.status === "executing" ? "animate-pulse" : ""} ${colors.glow}`}
                style={{ width: size, height: size }}
              />
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
                <div className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-mono whitespace-nowrap shadow-xl">
                  <div className={`${colors.text} font-semibold`}>{node.status.toUpperCase()}</div>
                  <div className="text-zinc-400 mt-0.5">{node.name}</div>
                  {node.duration > 0 && (
                    <div className="text-zinc-500 mt-0.5">{node.duration}ms</div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-1.5">
        {(["passed", "executing", "failed", "idle"] as TestStatus[]).map((s) => {
          const c = statusColor(s);
          return (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${c.bg}`} />
              <span className={`text-[10px] font-mono ${c.text} uppercase tracking-wider`}>{s}</span>
            </div>
          );
        })}
      </div>

      {/* Strand labels */}
      <div className="absolute top-4 right-4 flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-px bg-emerald-500 opacity-60" />
          <span className="text-[10px] font-mono text-emerald-400">Strand A</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-px bg-indigo-500 opacity-60" />
          <span className="text-[10px] font-mono text-indigo-400">Strand B</span>
        </div>
      </div>
    </div>
  );
}

// ─── AdvancedTerminal Component ───────────────────────────────────────────────

function AdvancedTerminal({ logs, running }: { logs: LogEntry[]; running: boolean }) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<LogLevel | "all">("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const filtered = logs.filter((l) => {
    const matchLevel = filter === "all" || l.level === filter;
    const matchSearch = search === "" || l.message.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchSearch;
  });

  return (
    <div className="flex flex-col h-full bg-[#0a0a0f] rounded-xl border border-zinc-800/60 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-8px_rgba(0,0,0,0.6)]">
      {/* Terminal header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/60 bg-zinc-900/60">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-mono text-zinc-400">playwright-runner — bash</span>
          </div>
          {running && (
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-mono text-emerald-400">RUNNING</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-600" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="filter logs..."
              className="bg-zinc-800/60 border border-zinc-700/60 rounded-md pl-7 pr-3 py-1 text-xs font-mono text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/50 w-36"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as LogLevel | "all")}
            className="bg-zinc-800/60 border border-zinc-700/60 rounded-md px-2 py-1 text-xs font-mono text-zinc-300 focus:outline-none focus:border-emerald-500/50"
          >
            <option value="all">ALL</option>
            <option value="info">INFO</option>
            <option value="success">SUCCESS</option>
            <option value="error">ERROR</option>
            <option value="warn">WARN</option>
            <option value="debug">DEBUG</option>
          </select>
        </div>
      </div>

      {/* Log output */}
      <div className="flex-1 overflow-y-auto p-4 space-y-0.5 font-mono text-xs scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-700">
        <AnimatePresence initial={false}>
          {filtered.map((log) => (
            <motion.div
              key={log.id}
              variants={terminalLine}
              initial="hidden"
              animate="visible"
              className="flex gap-3 hover:bg-white/[0.02] rounded px-1 py-0.5 group"
            >
              <span className="text-zinc-600 shrink-0 select-none">{log.timestamp}</span>
              <span className={`shrink-0 uppercase text-[10px] tracking-wider w-12 ${logColor(log.level)}`}>
                [{log.level.slice(0, 4)}]
              </span>
              <span className={`${logColor(log.level)} leading-relaxed break-all`}>{log.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {running && (
          <div className="flex items-center gap-2 px-1 py-0.5">
            <span className="text-zinc-600 shrink-0">—</span>
            <span className="text-emerald-400 animate-pulse">█</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-zinc-800/60 bg-zinc-900/40">
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-mono text-zinc-600">{filtered.length} lines</span>
          <span className="text-[10px] font-mono text-emerald-500">
            {logs.filter((l) => l.level === "success").length} passed
          </span>
          <span className="text-[10px] font-mono text-red-500">
            {logs.filter((l) => l.level === "error").length} failed
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Download className="w-3 h-3 text-zinc-600 hover:text-zinc-400 cursor-pointer transition-colors" />
          <span className="text-[10px] font-mono text-zinc-600">Export</span>
        </div>
      </div>
    </div>
  );
}

// ─── Suite Table ──────────────────────────────────────────────────────────────

function SuiteTable() {
  const [sortKey, setSortKey] = useState<"name" | "tests" | "passed" | "duration">("tests");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sorted = [...AUTOMATION_SUITES].sort((a, b) => {
    let av: number | string = a[sortKey];
    let bv: number | string = b[sortKey];
    if (sortKey === "duration") {
      av = parseFloat(String(a.duration));
      bv = parseFloat(String(b.duration));
    }
    if (typeof av === "string" && typeof bv === "string") {
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    }
    return sortDir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
  });

  const toggleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800/60 bg-zinc-900/30">
      <table className="w-full text-sm font-mono">
        <thead>
          <tr className="border-b border-zinc-800/60">
            {(["name", "tests", "passed", "duration"] as const).map((col) => (
              <th
                key={col}
                onClick={() => toggleSort(col)}
                className="px-4 py-3 text-left text-[10px] uppercase tracking-widest text-zinc-500 cursor-pointer hover:text-emerald-400 transition-colors select-none"
              >
                <div className="flex items-center gap-1">
                  {col}
                  {sortKey === col && (
                    <ChevronRight
                      className={`w-3 h-3 transition-transform ${sortDir === "desc" ? "rotate-90" : "-rotate-90"}`}
                    />
                  )}
                </div>
              </th>
            ))}
            <th className="px-4 py-3 text-left text-[10px] uppercase tracking-widest text-zinc-500">Framework</th>
            <th className="px-4 py-3 text-left text-[10px] uppercase tracking-widest text-zinc-500">Status</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((suite, i) => {
            const passRate = suite.tests > 0 ? Math.round((suite.passed / suite.tests) * 100) : 0;
            return (
              <motion.tr
                key={suite.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
                className="border-b border-zinc-800/30 hover:bg-white/[0.02] transition-colors group"
              >
                <td className="px-4 py-3 text-zinc-300 group-hover:text-white transition-colors">
                  {suite.name}
                </td>
                <td className="px-4 py-3 text-zinc-400">{suite.tests}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400">{suite.passed}</span>
                    <div className="flex-1 max-w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${passRate}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-zinc-600">{passRate}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-zinc-400">{suite.duration}</td>
                <td className="px-4 py-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                    {suite.framework}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${suite.status === "passing" ? "bg-emerald-400" : "bg-red-400"}`} />
                    <span className={`text-[10px] uppercase tracking-wider ${suite.status === "passing" ? "text-emerald-400" : "text-red-400"}`}>
                      {suite.status}
                    </span>
                  </div>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Metric Card ──────────────────────────────────────────────────────────────

function MetricCard({ metric, index }: { metric: SuiteMetric; index: number }) {
  return (
    <motion.div
      variants={scaleIn}
      custom={index}
      whileHover={{ y: -2, scale: 1.01 }}
      className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 hover:border-emerald-500/20 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_16px_-4px_rgba(0,0,0,0.4)]"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
          {metric.icon}
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-mono ${metric.positive ? "text-emerald-400" : "text-red-400"}`}>
          <ArrowUpRight className="w-3 h-3" />
          {metric.delta}
        </div>
      </div>
      <div className="text-2xl font-mono font-bold text-white tracking-tight">{metric.value}</div>
      <div className="text-xs font-mono text-zinc-500 mt-1 uppercase tracking-wider">{metric.label}</div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AutomationPage() {
  const [tests, setTests] = useState<TestNode[]>(INITIAL_TESTS);
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const [logCounter, setLogCounter] = useState(INITIAL_LOGS.length);
  const tickRef = useRef(0);
  const runIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animate helix tick
  useEffect(() => {
    const id = setInterval(() => {
      tickRef.current += 1;
      setTick(tickRef.current);
    }, 50);
    return () => clearInterval(id);
  }, []);

  const generateLogId = useCallback(() => {
    setLogCounter((c) => c + 1);
    return `l${logCounter + 1}`;
  }, [logCounter]);

  const addLog = useCallback((level: LogLevel, message: string) => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(now.getMilliseconds()).padStart(3, "0")}`;
    setLogs((prev) => [
      ...prev.slice(-80),
      { id: `l${Date.now()}`, timestamp: ts, level, message },
    ]);
  }, []);

  const startRun = useCallback(() => {
    if (running) return;
    setRunning(true);

    // Reset tests to idle/executing
    setTests((prev) =>
      prev.map((t) => ({ ...t, status: "idle" as TestStatus, duration: 0 }))
    );
    addLog("info", "▶ Starting test run — 20 tests across 8 suites");
    addLog("info", "Spawning 4 parallel Playwright workers...");

    let idx = 0;
    runIntervalRef.current = setInterval(() => {
      if (idx >= INITIAL_TESTS.length) {
        clearInterval(runIntervalRef.current!);
        setRunning(false);
        addLog("info", "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        addLog("success", `✓ Run complete — ${INITIAL_TESTS.filter((t) => t.status !== "failed").length} passed, 2 failed`);
        return;
      }

      const test = INITIAL_TESTS[idx];
      const willFail = test.id === "t07" || test.id === "t17";
      const dur = 200 + Math.floor(Math.random() * 800);

      setTests((prev) =>
        prev.map((t) =>
          t.id === test.id ? { ...t, status: "executing" as TestStatus } : t
        )
      );

      setTimeout(() => {
        const finalStatus: TestStatus = willFail ? "failed" : "passed";
        setTests((prev) =>
          prev.map((t) =>
            t.id === test.id ? { ...t, status: finalStatus, duration: dur } : t
          )
        );
        if (willFail) {
          addLog("error", `✗ ${test.name} — AssertionError [${dur}ms]`);
        } else {
          addLog("success", `✓ ${test.name} [${dur}ms]`);
        }
      }, 600);

      idx++;
    }, 400);
  }, [running, addLog]);

  const stopRun = useCallback(() => {
    if (runIntervalRef.current) clearInterval(runIntervalRef.current);
    setRunning(false);
    addLog("warn", "⚠ Run aborted by user");
  }, [addLog]);

  const resetRun = useCallback(() => {
    if (runIntervalRef.current) clearInterval(runIntervalRef.current);
    setRunning(false);
    setTests(INITIAL_TESTS);
    setLogs(INITIAL_LOGS);
    addLog("info", "↺ State reset — ready for new run");
  }, [addLog]);

  const passedCount = tests.filter((t) => t.status === "passed").length;
  const failedCount = tests.filter((t) => t.status === "failed").length;
  const executingCount = tests.filter((t) => t.status === "executing").length;

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      {/* Grid matrix overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]"
        style={{
          backgroundImage: "linear-gradient(rgba(16,185,129,1) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* ── Page Header ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mb-12"
        >
          <motion.div variants={fadeIn} className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">Live Suite</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800/60 border border-zinc-700/40">
              <Zap className="w-3 h-3 text-amber-400" />
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">High-Throughput Mode</span>
            </div>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-3"
          >
            Automation{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">
              Command Suite
            </span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-zinc-400 text-lg max-w-2xl leading-relaxed">
            High-throughput test orchestration with BiHelix strand visualization and real-time terminal streaming.
            Built by{" "}
            <span className="text-emerald-400 font-mono">{CANDIDATE_NAME}</span>,{" "}
            {CANDIDATE_ROLE} at {CANDIDATE_COMPANY}.
          </motion.p>

          {/* Run controls */}
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mt-6">
            <motion.button
              onClick={startRun}
              disabled={running}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-mono font-semibold text-sm transition-all duration-200 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
            >
              <Play className="w-4 h-4" />
              Run All Tests
            </motion.button>
            <motion.button
              onClick={stopRun}
              disabled={!running}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-300 font-mono text-sm transition-all duration-200 border border-zinc-700/60"
            >
              <Square className="w-4 h-4" />
              Stop
            </motion.button>
            <motion.button
              onClick={resetRun}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-sm transition-all duration-200 border border-zinc-700/60"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </motion.button>

            {/* Live counters */}
            <div className="ml-auto flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-sm text-emerald-400">{passedCount}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-red-400" />
                <span className="font-mono text-sm text-red-400">{failedCount}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Circle className="w-4 h-4 text-amber-400 animate-pulse" />
                <span className="font-mono text-sm text-amber-400">{executingCount}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* ── Metric Cards ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-12"
        >
          {SUITE_METRICS.map((m, i) => (
            <MetricCard key={m.label} metric={m} index={i} />
          ))}
        </motion.div>

        {/* ── BiHelix + Terminal ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {/* BiHelixStream */}
          <motion.div
            variants={slideInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.3),0_8px_32px_-8px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/60">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-mono text-zinc-300 font-semibold">BiHelixStream</span>
                <span className="text-[10px] font-mono text-zinc-600 ml-1">— test-case DNA</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-600">{tests.length} nodes</span>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
            </div>
            <BiHelixStream tests={tests} tick={tick} />
          </motion.div>

          {/* AdvancedTerminal */}
          <motion.div
            variants={slideInRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="h-[580px]"
          >
            <AdvancedTerminal logs={logs} running={running} />
          </motion.div>
        </div>

        {/* ── Suite Table ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mb-12"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <h2 className="text-lg font-mono font-semibold text-white">Test Suite Registry</h2>
              <span className="text-[10px] font-mono text-zinc-600 ml-1">— {AUTOMATION_SUITES.length} suites</span>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-zinc-600" />
              <span className="text-xs font-mono text-zinc-600">Click headers to sort</span>
            </div>
          </div>
          <SuiteTable />
        </motion.div>

        {/* ── Framework Breakdown ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12"
        >
          {/* Framework coverage */}
          <motion.div
            variants={fadeInUp}
            className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_16px_-4px_rgba(0,0,0,0.4)]"
          >
            <div className="flex items-center gap-2 mb-5">
              <Zap className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-mono font-semibold text-white">Framework Coverage</h3>
            </div>
            <div className="space-y-3">
              {[
                { name: "Playwright", pct: 62, tests: 255, color: "bg-emerald-500" },
                { name: "REST Assured", pct: 12, tests: 48, color: "bg-indigo-500" },
                { name: "Cypress", pct: 7, tests: 28, color: "bg-amber-500" },
                { name: "Selenium", pct: 5, tests: 19, color: "bg-red-500" },
                { name: "K6 (Perf)", pct: 14, tests: 62, color: "bg-purple-500" },
              ].map((fw) => (
                <div key={fw.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-zinc-400">{fw.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-zinc-600">{fw.tests} tests</span>
                      <span className="text-xs font-mono text-zinc-300">{fw.pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full ${fw.color} rounded-full`}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${fw.pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* CI/CD Pipeline status */}
          <motion.div
            variants={fadeInUp}
            className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_16px_-4px_rgba(0,0,0,0.4)]"
          >
            <div className="flex items-center gap-2 mb-5">
              <Activity className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-mono font-semibold text-white">CI/CD Pipeline Runs</h3>
            </div>
            <div className="space-y-2">
              {[
                { run: "#1042", branch: "main", status: "passed", duration: "4m 12s", time: "2h ago", trigger: "push" },
                { run: "#1041", branch: "feat/payment-v2", status: "failed", duration: "2m 38s", time: "4h ago", trigger: "PR" },
                { run: "#1040", branch: "main", status: "passed", duration: "4m 05s", time: "6h ago", trigger: "push" },
                { run: "#1039", branch: "fix/auth-token", status: "passed", duration: "3m 51s", time: "9h ago", trigger: "PR" },
                { run: "#1038", branch: "main", status: "passed", duration: "4m 22s", time: "12h ago", trigger: "schedule" },
                { run: "#1037", branch: "feat/search-v3", status: "passed", duration: "4m 44s", time: "1d ago", trigger: "PR" },
              ].map((run, i) => (
                <motion.div
                  key={run.run}
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-white/[0.02] transition-colors"
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${run.status === "passed" ? "bg-emerald-400" : "bg-red-400"}`} />
                  <span className="font-mono text-xs text-zinc-500 w-12 shrink-0">{run.run}</span>
                  <span className="font-mono text-xs text-zinc-400 flex-1 truncate">{run.branch}</span>
                  <span className="font-mono text-[10px] text-zinc-600 shrink-0">{run.duration}</span>
                  <span className="font-mono text-[10px] text-zinc-700 shrink-0">{run.time}</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                    run.status === "passed"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-red-500/10 text-red-400 border border-red-500/20"
                  }`}>
                    {run.trigger}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* ── System Resources ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-6 mb-12 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_16px_-4px_rgba(0,0,0,0.4)]"
        >
          <div className="flex items-center gap-2 mb-6">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-mono font-semibold text-white">Runner Resource Telemetry</h3>
            <div className="ml-auto flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-mono text-zinc-500">Live</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { label: "CPU Usage", value: 68, unit: "%", icon: <Cpu className="w-4 h-4" />, color: "emerald" },
              { label: "Memory", value: 54, unit: "%", icon: <MemoryStick className="w-4 h-4" />, color: "indigo" },
              { label: "Network I/O", value: 32, unit: "MB/s", icon: <Wifi className="w-4 h-4" />, color: "amber" },
            ].map((res) => (
              <div key={res.label} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`flex items-center gap-2 text-${res.color}-400`}>
                    {res.icon}
                    <span className="text-xs font-mono text-zinc-400">{res.label}</span>
                  </div>
                  <span className={`text-sm font-mono font-bold text-${res.color}-400`}>
                    {res.value}{res.unit}
                  </span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full bg-${res.color}-500 rounded-full`}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${res.value}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-zinc-700">
                  <span>0</span>
                  <span>50</span>
                  <span>100</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── About This Suite ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {[
            {
              icon: <GitBranch className="w-5 h-5 text-emerald-400" />,
              title: "BiHelix Architecture",
              body: "Each test case is represented as a node on a rotating double-helix strand. Amber nodes are executing, neon emerald nodes have passed, and crimson nodes have failed. The helix rotates continuously, giving a live DNA-like view of test health.",
            },
            {
              icon: <Terminal className="w-5 h-5 text-emerald-400" />,
              title: "Advanced Terminal",
              body: "Real-time log streaming with per-level filtering and full-text search. Logs are color-coded by severity and auto-scroll to the latest entry. Export the full run log as a plain-text artifact for CI/CD archiving.",
            },
            {
              icon: <AlertTriangle className="w-5 h-5 text-emerald-400" />,
              title: "Parallel Execution",
              body: "Tests run across 4 Playwright workers simultaneously, reducing the full regression cycle from 8 hours to under 45 minutes. Worker affinity is managed per suite to minimize browser context overhead.",
            },
          ].map((card) => (
            <motion.div
              key={card.title}
              variants={fadeInUp}
              whileHover={{ y: -3 }}
              className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-5 hover:border-emerald-500/20 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_16px_-4px_rgba(0,0,0,0.4)]"
            >
              <div className="p-2.5 rounded-xl bg-emerald-500/10 w-fit mb-4">
                {card.icon}
              </div>
              <h3 className="text-sm font-mono font-semibold text-white mb-2">{card.title}</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{card.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}