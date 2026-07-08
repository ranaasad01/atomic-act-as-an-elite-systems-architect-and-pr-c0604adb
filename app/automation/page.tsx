"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Activity, Terminal, Play, Square, RotateCcw, CheckCircle, XCircle, Clock, Zap, Code2, GitBranch, Layers, ChevronDown, ChevronUp, Filter, Download, Maximize2 } from 'lucide-react';
import { fadeInUp, fadeIn, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import {
  CANDIDATE_NAME,
  CANDIDATE_ROLE,
  CANDIDATE_COMPANY,
} from "@/lib/data";

// ─── Types ───────────────────────────────────────────────────────────────────

type NodeStatus = "idle" | "executing" | "passed" | "failed";

interface TestNode {
  id: string;
  name: string;
  status: NodeStatus;
  duration: number;
  angle: number;
  helixIndex: number;
  strand: 0 | 1;
}

interface TerminalLine {
  id: number;
  timestamp: string;
  level: "INFO" | "PASS" | "FAIL" | "WARN" | "DEBUG" | "PERF";
  message: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TEST_NAMES = [
  "test_veridat_auth_flow",
  "test_marketplace_search",
  "test_dataset_upload",
  "test_payment_gateway",
  "test_api_rate_limit",
  "test_user_permissions",
  "test_data_export_csv",
  "test_dashboard_render",
  "test_notification_push",
  "test_session_timeout",
  "test_concurrent_users",
  "test_schema_validation",
  "test_webhook_delivery",
  "test_cache_invalidation",
  "test_file_integrity",
  "test_oauth_callback",
  "test_pagination_cursor",
  "test_search_relevance",
  "test_audit_log_write",
  "test_billing_cycle",
];

const TERMINAL_TEMPLATES = [
  (ts: string) => `{"ts":"${ts}","level":"INFO","suite":"playwright","test":"test_veridat_auth_flow","action":"navigate","url":"https://app.veridat.io/login","status":"ok"}`,
  (ts: string) => `{"ts":"${ts}","level":"PASS","suite":"playwright","assertion":"expect(page.locator('[data-testid=dashboard]')).toBeVisible()","elapsed_ms":${Math.floor(Math.random() * 400 + 80)},"status":"passed"}`,
  (ts: string) => `{"ts":"${ts}","level":"PERF","suite":"jmeter","endpoint":"/api/v2/datasets","rps":${(Math.random() * 800 + 200).toFixed(1)},"p99_ms":${(Math.random() * 120 + 40).toFixed(1)},"error_rate":"${(Math.random() * 0.5).toFixed(2)}%"}`,
  (ts: string) => `{"ts":"${ts}","level":"INFO","suite":"api","method":"POST","path":"/api/v2/marketplace/search","body":{"query":"climate","filters":{"verified":true}},"status":200,"latency_ms":${Math.floor(Math.random() * 80 + 20)}}`,
  (ts: string) => `{"ts":"${ts}","level":"PASS","suite":"playwright","test":"test_dataset_upload","step":"file_drop_zone","file":"sample_climate_data.csv","size_kb":2048,"status":"uploaded"}`,
  (ts: string) => `{"ts":"${ts}","level":"WARN","suite":"jmeter","thread_group":"LoadTest_10k","active_threads":${Math.floor(Math.random() * 500 + 9500)},"queue_depth":${Math.floor(Math.random() * 200)},"heap_mb":${Math.floor(Math.random() * 512 + 1024)}}`,
  (ts: string) => `{"ts":"${ts}","level":"INFO","suite":"playwright","test":"test_payment_gateway","action":"fill","selector":"[name=card_number]","value":"4242424242424242","masked":true}`,
  (ts: string) => `{"ts":"${ts}","level":"PASS","suite":"api","endpoint":"/api/v2/users/me","assertion":"response.status === 200","assertion":"schema_valid","elapsed_ms":${Math.floor(Math.random() * 60 + 15)}}`,
  (ts: string) => `{"ts":"${ts}","level":"PERF","suite":"k6","scenario":"spike_test","vus":${Math.floor(Math.random() * 200 + 800)},"iterations":${Math.floor(Math.random() * 5000 + 10000)},"http_req_duration_p95":${(Math.random() * 200 + 100).toFixed(1)}ms}`,
  (ts: string) => `{"ts":"${ts}","level":"FAIL","suite":"playwright","test":"test_concurrent_users","error":"TimeoutError: locator.click: Timeout 30000ms exceeded","selector":"[data-testid=submit-btn]","retries":3}`,
  (ts: string) => `{"ts":"${ts}","level":"DEBUG","suite":"playwright","action":"screenshot","path":"artifacts/test_dashboard_render_1.png","viewport":"1920x1080"}`,
  (ts: string) => `{"ts":"${ts}","level":"INFO","suite":"api","method":"GET","path":"/api/v2/datasets?page=1&limit=50","status":200,"count":50,"total":1247,"latency_ms":${Math.floor(Math.random() * 40 + 10)}}`,
  (ts: string) => `{"ts":"${ts}","level":"PASS","suite":"playwright","test":"test_schema_validation","validator":"ajv","schema":"DatasetSchema_v3","errors":0,"warnings":0}`,
  (ts: string) => `{"ts":"${ts}","level":"PERF","suite":"jmeter","sampler":"HTTP Request","label":"POST /api/v2/upload","samples":${Math.floor(Math.random() * 1000 + 500)},"avg_ms":${Math.floor(Math.random() * 300 + 100)},"throughput":"${(Math.random() * 50 + 20).toFixed(1)}/sec"}`,
  (ts: string) => `{"ts":"${ts}","level":"INFO","suite":"playwright","browser":"chromium","version":"119.0.6045.105","workers":4,"test_count":${Math.floor(Math.random() * 50 + 380)},"parallel":true}`,
];

const STAT_CARDS = [
  { label: "Total Tests", key: "total", icon: Layers, color: "text-zinc-300" },
  { label: "Passed", key: "passed", icon: CheckCircle, color: "text-emerald-400" },
  { label: "Failed", key: "failed", icon: XCircle, color: "text-red-400" },
  { label: "Avg Duration", key: "avgDuration", icon: Clock, color: "text-amber-400" },
];

// ─── Utility ──────────────────────────────────────────────────────────────────

function getStatusColor(status: NodeStatus): string {
  switch (status) {
    case "executing": return "#f59e0b";
    case "passed": return "#10b981";
    case "failed": return "#ef4444";
    default: return "#52525b";
  }
}

function getLevelColor(level: TerminalLine["level"]): string {
  switch (level) {
    case "PASS": return "text-emerald-400";
    case "FAIL": return "text-red-400";
    case "WARN": return "text-amber-400";
    case "PERF": return "text-cyan-400";
    case "DEBUG": return "text-zinc-500";
    default: return "text-zinc-300";
  }
}

function getLevelBg(level: TerminalLine["level"]): string {
  switch (level) {
    case "PASS": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "FAIL": return "bg-red-500/10 text-red-400 border-red-500/20";
    case "WARN": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    case "PERF": return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
    case "DEBUG": return "bg-zinc-800/60 text-zinc-500 border-zinc-700/30";
    default: return "bg-zinc-800/40 text-zinc-300 border-zinc-700/20";
  }
}

function buildInitialNodes(): TestNode[] {
  const nodes: TestNode[] = [];
  const count = 20;
  for (let i = 0; i < count; i++) {
    const strand = (i % 2) as 0 | 1;
    nodes.push({
      id: `node-${i}`,
      name: TEST_NAMES[i % TEST_NAMES.length],
      status: "idle",
      duration: 0,
      angle: (i / count) * Math.PI * 4,
      helixIndex: i,
      strand,
    });
  }
  return nodes;
}

// ─── 3D Helix Scene ───────────────────────────────────────────────────────────

interface HelixSceneProps {
  nodes: TestNode[];
}

function HelixScene({ nodes }: HelixSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const connectorRefs = useRef<(THREE.Mesh | null)[]>([]);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    timeRef.current += delta * 0.3;
    if (groupRef.current) {
      groupRef.current.rotation.y = timeRef.current * 0.4;
    }

    nodes.forEach((node, i) => {
      const mesh = meshRefs.current[i];
      if (!mesh) return;
      const color = getStatusColor(node.status);
      (mesh.material as THREE.MeshStandardMaterial).color.set(color);
      (mesh.material as THREE.MeshStandardMaterial).emissive.set(color);
      const pulse = node.status === "executing" ? 0.4 + Math.sin(timeRef.current * 6 + i) * 0.3 : node.status === "passed" ? 0.3 : node.status === "failed" ? 0.25 : 0.05;
      (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
      const scale = node.status === "executing" ? 1.2 + Math.sin(timeRef.current * 8 + i) * 0.15 : 1.0;
      mesh.scale.setScalar(scale);
    });
  });

  const getNodePosition = (node: TestNode): [number, number, number] => {
    const t = node.angle;
    const radius = 1.4;
    const x = Math.cos(t + (node.strand === 1 ? Math.PI : 0)) * radius;
    const y = (node.helixIndex / 20) * 6 - 3;
    const z = Math.sin(t + (node.strand === 1 ? Math.PI : 0)) * radius;
    return [x, y, z];
  };

  return (
    <group ref={groupRef}>
      {/* Ambient + directional lights */}
      <ambientLight intensity={0.3} />
      <pointLight position={[4, 4, 4]} intensity={1.2} color="#10b981" />
      <pointLight position={[-4, -4, -4]} intensity={0.6} color="#6366f1" />
      <pointLight position={[0, 6, 0]} intensity={0.8} color="#f59e0b" />

      {/* Helix backbone tubes */}
      {[0, 1].map((strand) => {
        const points: THREE.Vector3[] = [];
        for (let i = 0; i <= 80; i++) {
          const t = (i / 80) * Math.PI * 4;
          const radius = 1.4;
          const x = Math.cos(t + (strand === 1 ? Math.PI : 0)) * radius;
          const y = (i / 80) * 6 - 3;
          const z = Math.sin(t + (strand === 1 ? Math.PI : 0)) * radius;
          points.push(new THREE.Vector3(x, y, z));
        }
        const curve = new THREE.CatmullRomCurve3(points);
        const tubeGeo = new THREE.TubeGeometry(curve, 120, 0.025, 8, false);
        return (
          <mesh key={strand} geometry={tubeGeo}>
            <meshStandardMaterial
              color={strand === 0 ? "#10b981" : "#6366f1"}
              emissive={strand === 0 ? "#10b981" : "#6366f1"}
              emissiveIntensity={0.4}
              transparent
              opacity={0.7}
            />
          </mesh>
        );
      })}

      {/* Connector rungs */}
      {Array.from({ length: 10 }).map((_, i) => {
        const t = (i / 10) * Math.PI * 4;
        const radius = 1.4;
        const y = (i / 10) * 6 - 3;
        const x0 = Math.cos(t) * radius;
        const z0 = Math.sin(t) * radius;
        const x1 = Math.cos(t + Math.PI) * radius;
        const z1 = Math.sin(t + Math.PI) * radius;
        const start = new THREE.Vector3(x0, y, z0);
        const end = new THREE.Vector3(x1, y, z1);
        const dir = end.clone().sub(start);
        const len = dir.length();
        const mid = start.clone().add(end).multiplyScalar(0.5);
        const cyl = new THREE.CylinderGeometry(0.015, 0.015, len, 6);
        const quat = new THREE.Quaternion();
        quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        return (
          <mesh key={`rung-${i}`} geometry={cyl} position={[mid.x, mid.y, mid.z]} quaternion={quat}>
            <meshStandardMaterial color="#3f3f46" emissive="#3f3f46" emissiveIntensity={0.2} transparent opacity={0.5} />
          </mesh>
        );
      })}

      {/* Test node spheres */}
      {nodes.map((node, i) => {
        const pos = getNodePosition(node);
        return (
          <mesh
            key={node.id}
            ref={(el) => { meshRefs.current[i] = el; }}
            position={pos}
          >
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              color={getStatusColor(node.status)}
              emissive={getStatusColor(node.status)}
              emissiveIntensity={0.3}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// ─── BiHelixStream Canvas ─────────────────────────────────────────────────────

interface BiHelixStreamProps {
  nodes: TestNode[];
}

function BiHelixStream({ nodes }: BiHelixStreamProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <HelixScene nodes={nodes} />
      </Canvas>
    </div>
  );
}

// ─── Advanced Terminal ────────────────────────────────────────────────────────

interface AdvancedTerminalProps {
  lines: TerminalLine[];
  isRunning: boolean;
  filterLevel: string;
  onFilterChange: (level: string) => void;
}

const FILTER_LEVELS = ["ALL", "PASS", "FAIL", "WARN", "PERF", "INFO", "DEBUG"];

function AdvancedTerminal({ lines, isRunning, filterLevel, onFilterChange }: AdvancedTerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  const filteredLines = filterLevel === "ALL" ? lines : lines.filter((l) => l.level === filterLevel);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filteredLines, autoScroll]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setAutoScroll(scrollHeight - scrollTop - clientHeight < 40);
  };

  return (
    <div className="flex flex-col h-full bg-[#09090b] border border-zinc-800/60 rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-8px_rgba(0,0,0,0.6)]">
      {/* Terminal header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800/60 bg-zinc-900/60 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-xs font-mono text-zinc-400 ml-2">
            qe-stream — playwright + jmeter + api
          </span>
          {isRunning && (
            <span className="flex items-center gap-1 text-xs font-mono text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-zinc-600">{filteredLines.length} lines</span>
          <button
            onClick={() => setAutoScroll((v) => !v)}
            className={`text-xs font-mono px-2 py-0.5 rounded border transition-colors duration-200 ${
              autoScroll
                ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
                : "border-zinc-700 text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {autoScroll ? "AUTO" : "MANUAL"}
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-1.5 px-4 py-2 border-b border-zinc-800/40 bg-zinc-900/30 flex-shrink-0 overflow-x-auto">
        <Filter className="w-3 h-3 text-zinc-600 flex-shrink-0" />
        {FILTER_LEVELS.map((lvl) => (
          <button
            key={lvl}
            onClick={() => onFilterChange(lvl)}
            className={`text-xs font-mono px-2 py-0.5 rounded border transition-all duration-200 flex-shrink-0 ${
              filterLevel === lvl
                ? getLevelBg(lvl as TerminalLine["level"])
                : "border-zinc-800 text-zinc-600 hover:text-zinc-400 hover:border-zinc-700"
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Log lines */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto font-mono text-xs leading-relaxed p-3 space-y-0.5 scrollbar-thin"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#27272a transparent" }}
      >
        <AnimatePresence initial={false}>
          {filteredLines.slice(-200).map((line) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-start gap-2 py-0.5 hover:bg-zinc-800/20 rounded px-1 group"
            >
              <span className="text-zinc-700 flex-shrink-0 select-none">{line.timestamp}</span>
              <span className={`flex-shrink-0 px-1.5 py-0 rounded border text-[10px] leading-4 ${getLevelBg(line.level)}`}>
                {line.level}
              </span>
              <span className={`break-all ${getLevelColor(line.level)}`}>{line.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {filteredLines.length === 0 && (
          <div className="flex items-center justify-center h-32 text-zinc-600">
            No {filterLevel !== "ALL" ? filterLevel : ""} entries yet
          </div>
        )}
      </div>

      {/* Terminal footer */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-zinc-800/40 bg-zinc-900/40 flex-shrink-0">
        <span className="text-xs font-mono text-zinc-600">
          $ playwright test --workers=4 --reporter=allure
        </span>
        <span className="text-xs font-mono text-zinc-700">
          {filteredLines.length} / {lines.length}
        </span>
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

const statCardVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut", delay: i * 0.08 },
  }),
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  index: number;
  delta?: string;
}

function StatCard({ label, value, icon: Icon, color, index, delta }: StatCardProps) {
  return (
    <motion.div
      custom={index}
      variants={statCardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ scale: 1.02, y: -2 }}
      className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 flex items-center gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_16px_-4px_rgba(0,0,0,0.4)] hover:border-zinc-700/60 transition-all duration-300"
    >
      <div className={`p-2.5 rounded-lg bg-zinc-800/60 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-mono text-zinc-500 tracking-wider uppercase">{label}</div>
        <div className={`text-xl font-mono font-bold ${color} mt-0.5`}>{value}</div>
      </div>
      {delta && (
        <div className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
          {delta}
        </div>
      )}
    </motion.div>
  );
}

// ─── Test Suite Table ─────────────────────────────────────────────────────────

interface SuiteRow {
  id: string;
  suite: string;
  tests: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: string;
  coverage: number;
  status: "passing" | "failing" | "running";
}

const SUITE_DATA: SuiteRow[] = [
  { id: "s1", suite: "E2E — Auth & Onboarding", tests: 48, passed: 47, failed: 1, skipped: 0, duration: "4m 12s", coverage: 98, status: "passing" },
  { id: "s2", suite: "E2E — Marketplace Search", tests: 62, passed: 62, failed: 0, skipped: 0, duration: "6m 38s", coverage: 100, status: "passing" },
  { id: "s3", suite: "API — Dataset CRUD", tests: 91, passed: 88, failed: 3, skipped: 0, duration: "2m 54s", coverage: 97, status: "failing" },
  { id: "s4", suite: "API — Payment Gateway", tests: 34, passed: 34, failed: 0, skipped: 0, duration: "1m 47s", coverage: 100, status: "passing" },
  { id: "s5", suite: "Performance — Load 10k", tests: 12, passed: 11, failed: 0, skipped: 1, duration: "18m 22s", coverage: 92, status: "running" },
  { id: "s6", suite: "E2E — Data Export Flows", tests: 29, passed: 28, failed: 1, skipped: 0, duration: "3m 05s", coverage: 97, status: "failing" },
  { id: "s7", suite: "API — Webhooks & Events", tests: 41, passed: 41, failed: 0, skipped: 0, duration: "1m 33s", coverage: 100, status: "passing" },
  { id: "s8", suite: "E2E — Admin Dashboard", tests: 55, passed: 53, failed: 2, skipped: 0, duration: "5m 48s", coverage: 96, status: "running" },
];

function SuiteStatusBadge({ status }: { status: SuiteRow["status"] }) {
  const map = {
    passing: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    failing: "bg-red-500/10 text-red-400 border-red-500/20",
    running: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };
  return (
    <span className={`text-xs font-mono px-2 py-0.5 rounded border ${map[status]} flex items-center gap-1.5`}>
      {status === "running" && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
      {status.toUpperCase()}
    </span>
  );
}

function CoverageBar({ value }: { value: number }) {
  const color = value >= 98 ? "bg-emerald-500" : value >= 90 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <span className="text-xs font-mono text-zinc-400 w-8 text-right">{value}%</span>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AutomationPage() {
  const [nodes, setNodes] = useState<TestNode[]>(buildInitialNodes);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [filterLevel, setFilterLevel] = useState("ALL");
  const [passedCount, setPassedCount] = useState(312);
  const [failedCount, setFailedCount] = useState(4);
  const [totalRuns, setTotalRuns] = useState(316);
  const [avgDuration, setAvgDuration] = useState("4m 38s");
  const [lineCounter, setLineCounter] = useState(0);
  const [mounted, setMounted] = useState(false);

  const lineCounterRef = useRef(0);
  const nodeIndexRef = useRef(0);
  const runIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nodeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const addTerminalLine = useCallback((level: TerminalLine["level"], message: string) => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(now.getMilliseconds()).padStart(3, "0")}`;
    lineCounterRef.current += 1;
    const id = lineCounterRef.current;
    setLineCounter(id);
    setTerminalLines((prev) => {
      const next = [...prev, { id, timestamp: ts, level, message }];
      return next.length > 500 ? next.slice(-500) : next;
    });
  }, []);

  const cycleNode = useCallback(() => {
    const idx = nodeIndexRef.current % 20;
    nodeIndexRef.current += 1;

    setNodes((prev) => {
      const next = [...prev];
      const node = { ...next[idx] };
      if (node.status === "idle" || node.status === "failed") {
        node.status = "executing";
      } else if (node.status === "executing") {
        const roll = Math.random();
        if (roll > 0.12) {
          node.status = "passed";
          setPassedCount((p) => p + 1);
          setTotalRuns((t) => t + 1);
        } else {
          node.status = "failed";
          setFailedCount((f) => f + 1);
          setTotalRuns((t) => t + 1);
        }
      } else {
        node.status = "executing";
      }
      next[idx] = node;
      return next;
    });
  }, []);

  const startRun = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);

    // Terminal stream
    runIntervalRef.current = setInterval(() => {
      const template = TERMINAL_TEMPLATES[Math.floor(Math.random() * TERMINAL_TEMPLATES.length)];
      const now = new Date();
      const ts = now.toISOString();
      const raw = template(ts);
      let level: TerminalLine["level"] = "INFO";
      if (raw.includes('"level":"PASS"')) level = "PASS";
      else if (raw.includes('"level":"FAIL"')) level = "FAIL";
      else if (raw.includes('"level":"WARN"')) level = "WARN";
      else if (raw.includes('"level":"PERF"')) level = "PERF";
      else if (raw.includes('"level":"DEBUG"')) level = "DEBUG";
      addTerminalLine(level, raw.replace(/"level":"[A-Z]+"[,]?/, "").replace(/^{/, "").replace(/}$/, "").trim());
    }, 280);

    // Node cycling
    nodeIntervalRef.current = setInterval(cycleNode, 600);
  }, [isRunning, addTerminalLine, cycleNode]);

  const stopRun = useCallback(() => {
    setIsRunning(false);
    if (runIntervalRef.current) clearInterval(runIntervalRef.current);
    if (nodeIntervalRef.current) clearInterval(nodeIntervalRef.current);
    runIntervalRef.current = null;
    nodeIntervalRef.current = null;
  }, []);

  const resetRun = useCallback(() => {
    stopRun();
    setNodes(buildInitialNodes());
    setTerminalLines([]);
    lineCounterRef.current = 0;
    nodeIndexRef.current = 0;
    setLineCounter(0);
  }, [stopRun]);

  useEffect(() => {
    return () => {
      if (runIntervalRef.current) clearInterval(runIntervalRef.current);
      if (nodeIntervalRef.current) clearInterval(nodeIntervalRef.current);
    };
  }, []);

  const passRate = totalRuns > 0 ? ((passedCount / totalRuns) * 100).toFixed(1) : "0.0";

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

      <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">

        {/* ── Page Header ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mb-10"
        >
          <motion.div variants={fadeIn} className="flex items-center gap-2 mb-3">
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase border border-emerald-500/20 bg-emerald-500/5 px-3 py-1 rounded-full">
              High-Throughput Suite
            </span>
            <span className="text-xs font-mono text-zinc-600">/automation</span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-3xl sm:text-4xl lg:text-5xl font-mono font-bold tracking-tight text-balance"
          >
            <span className="text-zinc-100">Automation</span>{" "}
            <span className="text-emerald-400">Command Suite</span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="mt-3 text-zinc-400 font-mono text-sm leading-relaxed max-w-2xl"
          >
            Live BiHelixStream visualization of 20 concurrent test nodes cycling through execution states,
            paired with a real-time JSON telemetry terminal streaming Playwright assertions, JMeter load
            metrics, and Veridat API endpoint checks.
          </motion.p>

          {/* Controls */}
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mt-6 flex-wrap">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={startRun}
              disabled={isRunning}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-900 disabled:text-emerald-700 text-black font-mono text-sm font-bold rounded-lg transition-all duration-200 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
            >
              <Play className="w-4 h-4" />
              {isRunning ? "RUNNING..." : "START RUN"}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={stopRun}
              disabled={!isRunning}
              className="flex items-center gap-2 px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-300 font-mono text-sm rounded-lg border border-zinc-700/60 transition-all duration-200"
            >
              <Square className="w-4 h-4" />
              STOP
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={resetRun}
              className="flex items-center gap-2 px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-sm rounded-lg border border-zinc-700/60 transition-all duration-200"
            >
              <RotateCcw className="w-4 h-4" />
              RESET
            </motion.button>

            <div className="flex items-center gap-2 ml-auto">
              <div className={`w-2 h-2 rounded-full ${isRunning ? "bg-emerald-400 animate-pulse" : "bg-zinc-600"}`} />
              <span className="text-xs font-mono text-zinc-500">
                {isRunning ? "Suite active — streaming telemetry" : "Suite idle — press START RUN"}
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <StatCard label="Total Runs" value={totalRuns.toLocaleString("en-US")} icon={Layers} color="text-zinc-300" index={0} />
          <StatCard label="Passed" value={passedCount.toLocaleString("en-US")} icon={CheckCircle} color="text-emerald-400" index={1} delta={`${passRate}%`} />
          <StatCard label="Failed" value={failedCount.toLocaleString("en-US")} icon={XCircle} color="text-red-400" index={2} />
          <StatCard label="Avg Duration" value={avgDuration} icon={Clock} color="text-amber-400" index={3} />
        </div>

        {/* ── 60/40 Split: Helix + Terminal ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-10"
          style={{ minHeight: "560px" }}
        >
          {/* BiHelixStream — 60% */}
          <motion.div
            variants={slideInLeft}
            className="lg:col-span-3 relative bg-zinc-900/40 border border-zinc-800/60 rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.3),0_8px_32px_-8px_rgba(0,0,0,0.5)]"
            style={{ minHeight: "520px" }}
          >
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-5 py-3 bg-gradient-to-b from-zinc-900/90 to-transparent">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-mono text-zinc-300 font-semibold">BiHelixStream</span>
                <span className="text-xs font-mono text-zinc-600">— 20 test nodes</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Executing
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Passed
                </span>
                <span className="flex items-center gap-1.5 text-red-400">
                  <span className="w-2 h-2 rounded-full bg-red-400" />
                  Failed
                </span>
              </div>
            </div>

            {/* Canvas */}
            {mounted && (
              <div className="absolute inset-0">
                <BiHelixStream nodes={nodes} />
              </div>
            )}

            {/* Node status overlay */}
            <div className="absolute bottom-0 left-0 right-0 z-10 px-5 py-4 bg-gradient-to-t from-zinc-900/90 to-transparent">
              <div className="flex flex-wrap gap-1.5">
                {nodes.map((node) => (
                  <motion.div
                    key={node.id}
                    animate={{
                      backgroundColor:
                        node.status === "executing"
                          ? "rgba(245,158,11,0.15)"
                          : node.status === "passed"
                          ? "rgba(16,185,129,0.1)"
                          : node.status === "failed"
                          ? "rgba(239,68,68,0.1)"
                          : "rgba(39,39,42,0.4)",
                      borderColor:
                        node.status === "executing"
                          ? "rgba(245,158,11,0.4)"
                          : node.status === "passed"
                          ? "rgba(16,185,129,0.3)"
                          : node.status === "failed"
                          ? "rgba(239,68,68,0.3)"
                          : "rgba(63,63,70,0.3)",
                    }}
                    transition={{ duration: 0.3 }}
                    className="text-[9px] font-mono px-1.5 py-0.5 rounded border truncate max-w-[120px]"
                    title={node.name}
                    style={{ color: getStatusColor(node.status) }}
                  >
                    {node.name.replace("test_", "")}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* AdvancedTerminal — 40% */}
          <motion.div
            variants={slideInRight}
            className="lg:col-span-2"
            style={{ minHeight: "520px" }}
          >
            <AdvancedTerminal
              lines={terminalLines}
              isRunning={isRunning}
              filterLevel={filterLevel}
              onFilterChange={setFilterLevel}
            />
          </motion.div>
        </motion.div>

        {/* ── Test Suite Table ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mb-10"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <Code2 className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-mono font-bold text-zinc-100">Test Suite Registry</h2>
              <span className="text-xs font-mono text-zinc-600 border border-zinc-800 px-2 py-0.5 rounded">
                {SUITE_DATA.length} suites
              </span>
            </div>
            <button className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-zinc-300 border border-zinc-800 hover:border-zinc-700 px-3 py-1.5 rounded-lg transition-all duration-200">
              <Download className="w-3.5 h-3.5" />
              Export Report
            </button>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_24px_-8px_rgba(0,0,0,0.4)]">
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-zinc-800/60 bg-zinc-900/60">
                    <th className="text-left px-5 py-3 text-zinc-500 tracking-wider uppercase font-semibold">Suite</th>
                    <th className="text-right px-4 py-3 text-zinc-500 tracking-wider uppercase font-semibold">Tests</th>
                    <th className="text-right px-4 py-3 text-zinc-500 tracking-wider uppercase font-semibold">Passed</th>
                    <th className="text-right px-4 py-3 text-zinc-500 tracking-wider uppercase font-semibold">Failed</th>
                    <th className="text-right px-4 py-3 text-zinc-500 tracking-wider uppercase font-semibold">Duration</th>
                    <th className="px-4 py-3 text-zinc-500 tracking-wider uppercase font-semibold min-w-[140px]">Coverage</th>
                    <th className="text-center px-4 py-3 text-zinc-500 tracking-wider uppercase font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {SUITE_DATA.map((row, i) => (
                    <motion.tr
                      key={row.id}
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: i * 0.05 }}
                      className="border-b border-zinc-800/30 hover:bg-zinc-800/20 transition-colors duration-150"
                    >
                      <td className="px-5 py-3.5 text-zinc-300 font-medium">{row.suite}</td>
                      <td className="px-4 py-3.5 text-right text-zinc-400">{row.tests}</td>
                      <td className="px-4 py-3.5 text-right text-emerald-400">{row.passed}</td>
                      <td className="px-4 py-3.5 text-right text-red-400">{row.failed > 0 ? row.failed : <span className="text-zinc-700">—</span>}</td>
                      <td className="px-4 py-3.5 text-right text-zinc-400">{row.duration}</td>
                      <td className="px-4 py-3.5">
                        <CoverageBar value={row.coverage} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <SuiteStatusBadge status={row.status} />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* ── Framework Cards ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mb-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
            <Zap className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-mono font-bold text-zinc-100">Automation Stack</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                name: "Playwright",
                role: "E2E Automation",
                desc: "400+ test scenarios across Chromium, Firefox, and WebKit. Parallel execution with 4 workers reduces regression cycle from 8h to 45min.",
                metrics: [{ label: "Tests", value: "400+" }, { label: "Workers", value: "4" }, { label: "Pass Rate", value: "98.7%" }],
                color: "emerald",
                icon: "PW",
              },
              {
                name: "JMeter",
                role: "Performance Testing",
                desc: "Load test plans sustaining 10,000 concurrent users on Veridat API. Ramp-up profiles, think-time simulation, and distributed execution.",
                metrics: [{ label: "Peak VUs", value: "10k" }, { label: "P99", value: "< 200ms" }, { label: "Error Rate", value: "< 0.1%" }],
                color: "amber",
                icon: "JM",
              },
              {
                name: "Postman + REST Assured",
                role: "API Contract Testing",
                desc: "Schema validation, contract testing, and automated regression for 60+ Veridat API endpoints. Integrated into GitHub Actions on every PR.",
                metrics: [{ label: "Endpoints", value: "60+" }, { label: "Assertions", value: "340+" }, { label: "Avg Latency", value: "38ms" }],
                color: "cyan",
                icon: "API",
              },
            ].map((fw, i) => (
              <motion.div
                key={fw.name}
                variants={scaleIn}
                custom={i}
                whileHover={{ y: -4, scale: 1.01 }}
                className="bg-zinc-900/50 border border-zinc-800/60 rounded-xl p-5 hover:border-zinc-700/60 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_16px_-4px_rgba(0,0,0,0.4)]"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-mono font-bold bg-${fw.color}-500/10 border border-${fw.color}-500/20 text-${fw.color}-400 flex-shrink-0`}>
                    {fw.icon}
                  </div>
                  <div>
                    <div className="text-sm font-mono font-bold text-zinc-100">{fw.name}</div>
                    <div className={`text-xs font-mono text-${fw.color}-400`}>{fw.role}</div>
                  </div>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed mb-4">{fw.desc}</p>
                <div className="grid grid-cols-3 gap-2">
                  {fw.metrics.map((m) => (
                    <div key={m.label} className="bg-zinc-800/40 rounded-lg p-2 text-center">
                      <div className={`text-sm font-mono font-bold text-${fw.color}-400`}>{m.value}</div>
                      <div className="text-[10px] font-mono text-zinc-600 mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── CI/CD Integration Banner ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="relative bg-gradient-to-r from-emerald-950/40 via-zinc-900/60 to-zinc-900/40 border border-emerald-500/15 rounded-xl p-6 overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <Activity className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <div className="text-sm font-mono font-bold text-zinc-100">GitHub Actions CI/CD Pipeline</div>
                <div className="text-xs font-mono text-zinc-500 mt-0.5">
                  Playwright + Allure reporting integrated on every pull request. Parallel matrix across 3 browsers.
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono text-emerald-400 font-semibold">Pipeline Healthy</span>
              </div>
              <div className="text-xs font-mono text-zinc-600 border border-zinc-800 px-3 py-2 rounded-lg">
                Last run: 2m ago
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}