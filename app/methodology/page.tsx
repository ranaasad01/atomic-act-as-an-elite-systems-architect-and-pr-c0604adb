"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform, type Variants } from "framer-motion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CANDIDATE_NAME,
  CANDIDATE_ROLE,
  CANDIDATE_COMPANY,
  skills,
  experience,
  education,
} from "@/lib/data";
import { fadeInUp, fadeIn, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import { FlaskConical, GitBranch, Layers, Terminal, Zap, Shield, Activity, CheckCircle, AlertCircle, ChevronRight, Code2, Database, Cpu, BarChart3, BookOpen, Award, Clock, MapPin, ExternalLink } from 'lucide-react';

// ─── Inline mock data ────────────────────────────────────────────────────────

const mutationData = {
  killed: 847,
  survived: 112,
  total: 959,
  score: 88.3,
  operators: [
    { name: "Arithmetic Replacement", killed: 214, total: 231, color: "#10b981" },
    { name: "Relational Replacement", killed: 198, total: 210, color: "#34d399" },
    { name: "Logical Connector", killed: 167, total: 189, color: "#6ee7b7" },
    { name: "Statement Deletion", killed: 143, total: 172, color: "#a7f3d0" },
    { name: "Constant Replacement", killed: 125, total: 157, color: "#d1fae5" },
  ],
};

const propertyTestingExamples = [
  {
    title: "Idempotency Invariant",
    language: "python",
    code: `from hypothesis import given, strategies as st

@given(st.dictionaries(st.text(), st.integers()))
def test_api_idempotency(payload):
    """POST twice → same result both times."""
    r1 = client.post("/api/process", json=payload)
    r2 = client.post("/api/process", json=payload)
    assert r1.json() == r2.json()
    assert r1.status_code == r2.status_code`,
    description:
      "Verifies that repeated identical requests produce identical outcomes. Critical for payment and data-mutation endpoints.",
  },
  {
    title: "Commutativity Property",
    language: "python",
    code: `@given(st.lists(st.integers(), min_size=1))
def test_sort_commutativity(items):
    """Sorting is order-independent."""
    shuffled = items.copy()
    random.shuffle(shuffled)
    assert sorted(items) == sorted(shuffled)`,
    description:
      "Ensures algorithmic correctness regardless of input ordering. Catches subtle ordering bugs that example-based tests miss.",
  },
  {
    title: "Round-Trip Serialization",
    language: "typescript",
    code: `import fc from "fast-check";

test("JSON round-trip preserves data", () => {
  fc.assert(
    fc.property(fc.record({
      id: fc.uuid(),
      amount: fc.float({ min: 0, max: 1e6 }),
      tags: fc.array(fc.string()),
    }), (obj) => {
      const serialized = JSON.stringify(obj);
      const restored = JSON.parse(serialized);
      expect(restored).toEqual(obj);
    })
  );
});`,
    description:
      "Validates that serialization and deserialization are perfect inverses across arbitrary data shapes.",
  },
];

const timelineItems = [
  {
    id: "daticsai",
    type: "experience",
    title: "SQA Engineer",
    org: "DaticsAI",
    period: "2023 — Present",
    location: "Islamabad, Pakistan",
    description:
      "Leading quality engineering for the Veridat Data Marketplace. Architecting end-to-end automation frameworks and driving 98.7% test coverage across API, UI, and performance layers.",
    highlights: [
      "Built Playwright E2E suite covering 400+ test scenarios",
      "Reduced regression cycle from 8 hours to 45 minutes",
      "Implemented chaos engineering reducing incidents by 62%",
      "Designed JMeter plans sustaining 10,000 concurrent users",
    ],
    tech: ["Playwright", "Python", "JMeter", "GitHub Actions", "Docker"],
    color: "#10b981",
    side: "left",
  },
  {
    id: "techventures",
    type: "experience",
    title: "QA Engineer Intern",
    org: "TechVentures PK",
    period: "2022 — 2023",
    location: "Islamabad, Pakistan",
    description:
      "Developed manual and automated test strategies for fintech web applications. Executed regression, smoke, and exploratory testing cycles across payment gateway flows.",
    highlights: [
      "Authored 200+ test cases in TestRail",
      "Automated 60% of regression suite with Selenium",
      "Identified 45 critical defects during UAT",
    ],
    tech: ["Selenium", "Java", "TestRail", "JIRA", "Postman"],
    color: "#34d399",
    side: "right",
  },
  {
    id: "comsats",
    type: "education",
    title: "BS Software Engineering",
    org: "COMSATS University Islamabad",
    period: "2018 — 2022",
    location: "Islamabad, Pakistan",
    description:
      "Graduated with distinction. Specialized in software quality assurance, distributed systems, and formal verification methods. Final year project on automated mutation testing frameworks.",
    highlights: [
      "CGPA: 3.7 / 4.0",
      "Final project: Automated Mutation Testing Framework",
      "Dean's List — 4 consecutive semesters",
    ],
    tech: ["Java", "Python", "Software Testing", "Algorithms", "Databases"],
    color: "#6ee7b7",
    side: "left",
  },
];

const tagCloudSkills = [
  { label: "Playwright", weight: 95, color: "#10b981" },
  { label: "Selenium", weight: 90, color: "#34d399" },
  { label: "JMeter", weight: 88, color: "#6ee7b7" },
  { label: "Postman", weight: 92, color: "#10b981" },
  { label: "Python", weight: 88, color: "#a7f3d0" },
  { label: "TypeScript", weight: 82, color: "#34d399" },
  { label: "CI/CD", weight: 85, color: "#10b981" },
  { label: "Docker", weight: 80, color: "#6ee7b7" },
  { label: "Cypress", weight: 85, color: "#34d399" },
  { label: "REST Assured", weight: 80, color: "#a7f3d0" },
  { label: "GitHub Actions", weight: 85, color: "#10b981" },
  { label: "K6", weight: 75, color: "#6ee7b7" },
  { label: "Allure", weight: 82, color: "#34d399" },
  { label: "BDD", weight: 88, color: "#10b981" },
  { label: "TDD", weight: 85, color: "#a7f3d0" },
  { label: "Mutation Testing", weight: 80, color: "#6ee7b7" },
  { label: "Chaos Engineering", weight: 70, color: "#34d399" },
  { label: "SQL", weight: 85, color: "#10b981" },
  { label: "MongoDB", weight: 75, color: "#a7f3d0" },
  { label: "JIRA", weight: 90, color: "#6ee7b7" },
];

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedCounter({
  target,
  duration = 2000,
  decimals = 0,
  suffix = "",
}: {
  target: number;
  duration?: number;
  decimals?: number;
  suffix?: string;
}) {
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    const startTime = performance.now();
    const startVal = 0;
    const endVal = target;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(startVal + (endVal - startVal) * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [started, target, duration]);

  return (
    <motion.span
      onViewportEnter={() => setStarted(true)}
      viewport={{ once: true }}
    >
      {value.toFixed(decimals)}
      {suffix}
    </motion.span>
  );
}

// ─── Mutation Score Gauge ─────────────────────────────────────────────────────

function MutationGauge({ score }: { score: number }) {
  const [animScore, setAnimScore] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1800, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimScore(score * eased);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 400);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animScore / 100) * circumference * 0.75;
  const startAngle = 135;

  return (
    <div className="relative flex items-center justify-center w-52 h-52">
      <svg width="208" height="208" className="absolute inset-0 -rotate-[135deg]">
        <circle
          cx="104"
          cy="104"
          r={radius}
          fill="none"
          stroke="#1a2e1a"
          strokeWidth="12"
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          strokeLinecap="round"
        />
        <circle
          cx="104"
          cy="104"
          r={radius}
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth="12"
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          strokeDashoffset={mounted ? circumference * 0.75 - (animScore / 100) * circumference * 0.75 : circumference * 0.75}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.05s linear" }}
        />
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
      </svg>
      <div className="flex flex-col items-center z-10">
        <span className="text-4xl font-mono font-bold text-emerald-400">
          {animScore.toFixed(1)}
        </span>
        <span className="text-xs font-mono text-zinc-500 mt-1">Mutation Score</span>
        <span className="text-[10px] font-mono text-emerald-600 mt-0.5">EXCELLENT</span>
      </div>
    </div>
  );
}

// ─── 3D Tag Cloud (R3F) ───────────────────────────────────────────────────────

function TagSprite({
  label,
  position,
  color,
  weight,
  mouseX,
  mouseY,
}: {
  label: string;
  position: [number, number, number];
  color: string;
  weight: number;
  mouseX: number;
  mouseY: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const basePos = useRef(new THREE.Vector3(...position));
  const currentPos = useRef(new THREE.Vector3(...position));
  const velocity = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;

    // Gentle float
    const floatY = Math.sin(t * 0.4 + position[0] * 2) * 0.08;
    const floatX = Math.cos(t * 0.3 + position[1] * 1.5) * 0.05;

    // Mouse repulsion
    const mx = mouseX * 4;
    const my = mouseY * 4;
    const dx = currentPos.current.x - mx;
    const dy = currentPos.current.y - my;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const repulse = dist < 2 ? (2 - dist) * 0.3 : 0;

    const targetX = basePos.current.x + floatX + (dist < 2 ? (dx / dist) * repulse : 0);
    const targetY = basePos.current.y + floatY + (dist < 2 ? (dy / dist) * repulse : 0);

    currentPos.current.x += (targetX - currentPos.current.x) * 0.05;
    currentPos.current.y += (targetY - currentPos.current.y) * 0.05;

    meshRef.current.position.x = currentPos.current.x;
    meshRef.current.position.y = currentPos.current.y;
    meshRef.current.position.z = basePos.current.z;
    meshRef.current.rotation.y = Math.sin(t * 0.2) * 0.1;
  });

  const scale = 0.6 + (weight / 100) * 0.8;

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <planeGeometry args={[1.4, 0.45]} />
      <meshBasicMaterial color={color} transparent opacity={0.15} />
    </mesh>
  );
}

function TagCloudScene({ mouseX, mouseY }: { mouseX: number; mouseY: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const positions = tagCloudSkills.map((_, i) => {
    const phi = Math.acos(-1 + (2 * i) / tagCloudSkills.length);
    const theta = Math.sqrt(tagCloudSkills.length * Math.PI) * phi;
    return [
      3.5 * Math.cos(theta) * Math.sin(phi),
      3.5 * Math.sin(theta) * Math.sin(phi),
      3.5 * Math.cos(phi),
    ] as [number, number, number];
  });

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.08;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.15;
  });

  return (
    <group ref={groupRef}>
      {tagCloudSkills.map((skill, i) => (
        <TagSprite
          key={skill.label}
          label={skill.label}
          position={positions[i]}
          color={skill.color}
          weight={skill.weight}
          mouseX={mouseX}
          mouseY={mouseY}
        />
      ))}
      {/* Wireframe sphere */}
      <mesh>
        <sphereGeometry args={[3.5, 24, 24]} />
        <meshBasicMaterial color="#10b981" wireframe transparent opacity={0.04} />
      </mesh>
    </group>
  );
}

// ─── Tag Cloud HTML Overlay ───────────────────────────────────────────────────

function TagCloudOverlay() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMouseX(((e.clientX - rect.left) / rect.width - 0.5) * 2);
    setMouseY(-((e.clientY - rect.top) / rect.height - 0.5) * 2);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[480px] rounded-2xl overflow-hidden border border-emerald-500/10 bg-[#0a0f0a]"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { setMouseX(0); setMouseY(0); }}
    >
      {/* R3F Canvas */}
      <Canvas camera={{ position: [0, 0, 9], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <TagCloudScene mouseX={mouseX} mouseY={mouseY} />
      </Canvas>

      {/* HTML tag labels overlay */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="relative w-full h-full">
          {tagCloudSkills.map((skill, i) => {
            const angle = (i / tagCloudSkills.length) * 2 * Math.PI;
            const radiusX = 38 + (skill.weight / 100) * 8;
            const radiusY = 28 + (skill.weight / 100) * 6;
            const x = 50 + radiusX * Math.cos(angle + mouseX * 0.3);
            const y = 50 + radiusY * Math.sin(angle + mouseY * 0.3);
            const fontSize = 9 + (skill.weight / 100) * 5;

            return (
              <motion.div
                key={skill.label}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer"
                style={{ left: `${x}%`, top: `${y}%` }}
                whileHover={{ scale: 1.3, zIndex: 10 }}
                onHoverStart={() => setHoveredTag(skill.label)}
                onHoverEnd={() => setHoveredTag(null)}
              >
                <span
                  className="font-mono font-semibold tracking-wide px-2 py-0.5 rounded border transition-all duration-200"
                  style={{
                    fontSize: `${fontSize}px`,
                    color: skill.color,
                    borderColor: `${skill.color}40`,
                    backgroundColor: `${skill.color}10`,
                    boxShadow: hoveredTag === skill.label ? `0 0 12px ${skill.color}60` : "none",
                  }}
                >
                  {skill.label}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Corner decoration */}
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-[10px] font-mono text-emerald-500 tracking-widest uppercase">
          Interactive Skill Cloud
        </span>
      </div>
    </div>
  );
}

// ─── Sparkline mini chart ─────────────────────────────────────────────────────

function MiniBar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          whileInView={{ width: `${(value / max) * 100}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        />
      </div>
      <span className="text-xs font-mono text-zinc-400 w-8 text-right">{value}</span>
    </div>
  );
}

// ─── Code Block ───────────────────────────────────────────────────────────────

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative rounded-xl border border-zinc-800 bg-[#0d1117] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
          <span className="ml-2 text-[10px] font-mono text-zinc-500 tracking-widest uppercase">
            {language}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="text-[10px] font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-1"
        >
          {copied ? (
            <>
              <CheckCircle className="w-3 h-3" /> Copied
            </>
          ) : (
            <>
              <Code2 className="w-3 h-3" /> Copy
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-zinc-300 overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ─── Timeline Card ────────────────────────────────────────────────────────────

function TimelineCard({
  item,
  index,
}: {
  item: (typeof timelineItems)[0];
  index: number;
}) {
  const isLeft = item.side === "left";
  const variant = isLeft ? slideInLeft : slideInRight;

  return (
    <div className={`relative flex items-start gap-8 ${isLeft ? "flex-row" : "flex-row-reverse"} md:flex-row`}>
      {/* Card */}
      <motion.div
        variants={variant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className={`flex-1 ${isLeft ? "md:pr-8" : "md:pl-8"}`}
      >
        <motion.div
          whileHover={{ y: -4, boxShadow: `0 8px 32px ${item.color}20` }}
          transition={{ duration: 0.3 }}
          className="relative rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-6 group"
          style={{ borderColor: `${item.color}20` }}
        >
          {/* Type badge */}
          <div className="flex items-center justify-between mb-3">
            <span
              className="text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded-full border"
              style={{ color: item.color, borderColor: `${item.color}40`, backgroundColor: `${item.color}10` }}
            >
              {item.type === "experience" ? "Experience" : "Education"}
            </span>
            <div className="flex items-center gap-1 text-zinc-500">
              <Clock className="w-3 h-3" />
              <span className="text-[10px] font-mono">{item.period}</span>
            </div>
          </div>

          <h3 className="text-lg font-mono font-bold text-white mb-0.5">{item.title}</h3>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-sm font-mono font-semibold" style={{ color: item.color }}>
              {item.org}
            </span>
            <span className="text-zinc-600">·</span>
            <div className="flex items-center gap-1 text-zinc-500">
              <MapPin className="w-3 h-3" />
              <span className="text-xs font-mono">{item.location}</span>
            </div>
          </div>

          <p className="text-sm text-zinc-400 leading-relaxed mb-4">{item.description}</p>

          <ul className="space-y-1.5 mb-4">
            {(item.highlights ?? []).map((h, hi) => (
              <li key={hi} className="flex items-start gap-2 text-xs font-mono text-zinc-400">
                <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: item.color }} />
                {h}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-1.5">
            {(item.tech ?? []).map((t) => (
              <span
                key={t}
                className="text-[10px] font-mono px-2 py-0.5 rounded border border-zinc-700 text-zinc-400 bg-zinc-800/50"
              >
                {t}
              </span>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Center dot */}
      <div className="hidden md:flex flex-col items-center flex-shrink-0 w-4">
        <motion.div
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="w-4 h-4 rounded-full border-2 flex items-center justify-center"
          style={{ borderColor: item.color, backgroundColor: `${item.color}20` }}
        >
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
        </motion.div>
      </div>

      {/* Spacer for alternating layout */}
      <div className="hidden md:block flex-1" />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MethodologyPage() {
  const [activeCodeTab, setActiveCodeTab] = useState(0);
  const [liveScore, setLiveScore] = useState(mutationData.score);
  const [liveKilled, setLiveKilled] = useState(mutationData.killed);
  const [liveTotal, setLiveTotal] = useState(mutationData.total);

  // Simulate live mutation score updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveKilled((k) => k + Math.floor(Math.random() * 3));
      setLiveTotal((t) => t + Math.floor(Math.random() * 3 + 1));
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setLiveScore(parseFloat(((liveKilled / liveTotal) * 100).toFixed(1)));
  }, [liveKilled, liveTotal]);

  return (
    <main className="min-h-screen bg-[#09090b] text-white overflow-x-hidden">
      {/* Grid matrix background */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Radial glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none z-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32">

        {/* ── Page Header ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mb-20"
        >
          <motion.div variants={fadeIn} className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5">
              <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Deep-Tech Methodology
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono text-zinc-500">Live metrics active</span>
            </div>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-5xl md:text-7xl font-mono font-black tracking-tight text-white mb-6 text-balance"
          >
            Testing{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">
              Methodology
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg text-zinc-400 leading-relaxed max-w-2xl font-mono text-pretty"
          >
            A rigorous, multi-layered quality engineering philosophy combining mutation testing,
            property-based verification, chaos engineering, and continuous telemetry to achieve
            near-zero defect escape rates.
          </motion.p>
        </motion.div>

        {/* ── Section 1: Mutation Score Documentation ── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mb-28"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <FlaskConical className="w-4 h-4 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-mono font-bold text-white tracking-tight">
              Mutation Score Analysis
            </h2>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-500/20 to-transparent" />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Formula + Gauge */}
            <motion.div variants={scaleIn} className="space-y-6">
              {/* Formula card */}
              <div className="rounded-2xl border border-emerald-500/15 bg-zinc-900/60 backdrop-blur-sm p-8">
                <div className="flex items-center gap-2 mb-6">
                  <span className="text-xs font-mono text-emerald-500 tracking-widest uppercase">
                    Core Formula
                  </span>
                </div>

                {/* MS formula */}
                <div className="flex items-center justify-center py-8 mb-6">
                  <div className="text-center">
                    <div className="text-3xl font-mono font-black text-white tracking-tight mb-2">
                      MS ={" "}
                      <span className="text-emerald-400">K</span>
                      <span className="text-zinc-500"> / </span>
                      <span className="text-zinc-300">D</span>
                      <span className="text-zinc-500"> × </span>
                      <span className="text-zinc-300">100</span>
                    </div>
                    <div className="flex items-center justify-center gap-8 mt-4 text-xs font-mono text-zinc-500">
                      <div className="flex items-center gap-1.5">
                        <span className="text-emerald-400 font-bold">K</span>
                        <span>= Killed Mutants</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-zinc-300 font-bold">D</span>
                        <span>= Total Mutants</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live stats */}
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-zinc-800">
                  <div className="text-center">
                    <div className="text-2xl font-mono font-bold text-emerald-400">
                      <AnimatedCounter target={liveKilled} duration={1200} />
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500 mt-1 uppercase tracking-wider">
                      Killed
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-mono font-bold text-red-400">
                      <AnimatedCounter target={liveTotal - liveKilled} duration={1200} />
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500 mt-1 uppercase tracking-wider">
                      Survived
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-mono font-bold text-zinc-300">
                      <AnimatedCounter target={liveTotal} duration={1200} />
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500 mt-1 uppercase tracking-wider">
                      Total
                    </div>
                  </div>
                </div>
              </div>

              {/* Gauge */}
              <div className="rounded-2xl border border-emerald-500/15 bg-zinc-900/60 backdrop-blur-sm p-8 flex flex-col items-center">
                <MutationGauge score={liveScore} />
                <div className="mt-4 text-center">
                  <p className="text-xs font-mono text-zinc-500 max-w-xs text-center leading-relaxed">
                    Live mutation score updated every 3.2s. Target threshold: 85%. Current
                    status:{" "}
                    <span className="text-emerald-400">
                      {liveScore >= 85 ? "PASSING" : "BELOW THRESHOLD"}
                    </span>
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Operator breakdown */}
            <motion.div variants={fadeInUp} className="space-y-6">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-8 h-full">
                <div className="flex items-center gap-2 mb-6">
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-mono text-zinc-300 font-semibold">
                    Mutation Operator Breakdown
                  </span>
                </div>

                <div className="space-y-5">
                  {mutationData.operators.map((op) => (
                    <div key={op.name} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-zinc-400">{op.name}</span>
                        <span className="text-xs font-mono text-zinc-500">
                          {op.killed}/{op.total}
                        </span>
                      </div>
                      <MiniBar value={op.killed} max={op.total} color={op.color} />
                      <div className="text-[10px] font-mono text-zinc-600 text-right">
                        {((op.killed / op.total) * 100).toFixed(1)}% kill rate
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-zinc-800 space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs font-mono text-emerald-400 tracking-wider uppercase">
                      Methodology Notes
                    </span>
                  </div>
                  <p className="text-xs font-mono text-zinc-500 leading-relaxed">
                    Mutation testing is executed via{" "}
                    <span className="text-emerald-400">mutmut</span> (Python) and{" "}
                    <span className="text-emerald-400">Stryker</span> (TypeScript) on every
                    PR merge. Equivalent mutants are manually reviewed and excluded from the
                    denominator to prevent score inflation.
                  </p>
                  <p className="text-xs font-mono text-zinc-500 leading-relaxed">
                    Operators cover arithmetic, relational, logical, statement deletion, and
                    constant replacement. A score below 85% blocks the pipeline gate.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* ── Section 2: Property-Based Testing ── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mb-28"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Cpu className="w-4 h-4 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-mono font-bold text-white tracking-tight">
              Property-Based Testing
            </h2>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-500/20 to-transparent" />
          </motion.div>

          {/* Intro prose */}
          <motion.div
            variants={fadeInUp}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 mb-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-4">
                <h3 className="text-lg font-mono font-bold text-white">
                  Beyond Example-Based Testing
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed font-mono">
                  Property-based testing (PBT) generates hundreds of randomized inputs to verify
                  mathematical invariants rather than specific expected outputs. Using{" "}
                  <span className="text-emerald-400">Hypothesis</span> for Python and{" "}
                  <span className="text-emerald-400">fast-check</span> for TypeScript, PBT
                  surfaces edge cases that no human would think to write.
                </p>
                <p className="text-sm text-zinc-400 leading-relaxed font-mono">
                  The key insight: instead of asserting{" "}
                  <span className="text-emerald-400">f(2) == 4</span>, we assert{" "}
                  <span className="text-emerald-400">f(x) == f(f(x))</span> for all x. This
                  catches entire classes of bugs with a single test.
                </p>
              </div>
              <div className="space-y-4">
                {[
                  { label: "Invariants Defined", value: "47", icon: Shield },
                  { label: "Shrink Cycles / Run", value: "200+", icon: Zap },
                  { label: "Edge Cases Found", value: "23", icon: AlertCircle },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center gap-3 p-3 rounded-xl border border-zinc-800 bg-zinc-900/60"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                      <stat.icon className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-lg font-mono font-bold text-white">{stat.value}</div>
                      <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                        {stat.label}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Code tabs */}
          <motion.div variants={scaleIn} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
            {/* Tab bar */}
            <div className="flex items-center gap-0 border-b border-zinc-800 bg-zinc-900/80 overflow-x-auto">
              {propertyTestingExamples.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => setActiveCodeTab(i)}
                  className={`px-5 py-3 text-xs font-mono tracking-wide whitespace-nowrap transition-all duration-200 border-b-2 ${
                    activeCodeTab === i
                      ? "text-emerald-400 border-emerald-400 bg-emerald-500/5"
                      : "text-zinc-500 border-transparent hover:text-zinc-300"
                  }`}
                >
                  {ex.title}
                </button>
              ))}
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm font-mono text-zinc-400 leading-relaxed">
                {propertyTestingExamples[activeCodeTab]?.description ?? ""}
              </p>
              <CodeBlock
                code={propertyTestingExamples[activeCodeTab]?.code ?? ""}
                language={propertyTestingExamples[activeCodeTab]?.language ?? ""}
              />
            </div>
          </motion.div>
        </motion.section>

        {/* ── Section 3: Interactive Tag Cloud ── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mb-28"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Layers className="w-4 h-4 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-mono font-bold text-white tracking-tight">
              Skill Topology
            </h2>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-500/20 to-transparent" />
          </motion.div>

          <motion.p variants={fadeInUp} className="text-sm font-mono text-zinc-400 mb-8 max-w-2xl leading-relaxed">
            Move your cursor over the cloud to interact. Tags repel from the cursor using spring
            physics. Tag size reflects proficiency level. The sphere rotates continuously to
            reveal the full skill topology.
          </motion.p>

          <motion.div variants={scaleIn}>
            <TagCloudOverlay />
          </motion.div>

          {/* Skill category legend */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8"
          >
            {[
              { category: "Automation", count: 4, color: "#10b981" },
              { category: "Performance", count: 3, color: "#34d399" },
              { category: "CI/CD & DevOps", count: 3, color: "#6ee7b7" },
              { category: "Advanced QE", count: 3, color: "#a7f3d0" },
            ].map((cat) => (
              <motion.div
                key={cat.category}
                variants={fadeInUp}
                className="flex items-center gap-3 p-3 rounded-xl border border-zinc-800 bg-zinc-900/40"
              >
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <div>
                  <div className="text-xs font-mono text-zinc-300">{cat.category}</div>
                  <div className="text-[10px] font-mono text-zinc-600">{cat.count} tools</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* ── Section 4: Timeline ── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mb-20"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <GitBranch className="w-4 h-4 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-mono font-bold text-white tracking-tight">
              Career Timeline
            </h2>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-500/20 to-transparent" />
          </motion.div>

          <div className="relative">
            {/* Center line */}
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-500/30 via-emerald-500/10 to-transparent -translate-x-1/2" />

            <div className="space-y-12">
              {timelineItems.map((item, i) => (
                <TimelineCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </div>
        </motion.section>

        {/* ── Section 5: Testing Philosophy Summary ── */}
        <motion.section
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-mono font-bold text-white tracking-tight">
              Quality Philosophy
            </h2>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-500/20 to-transparent" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: FlaskConical,
                title: "Shift-Left Verification",
                body: "Quality gates begin at the PR level. Static analysis, unit mutation scores, and contract tests run before any code reaches staging. Defects cost 10x less to fix at this stage.",
              },
              {
                icon: Activity,
                title: "Continuous Telemetry",
                body: "P99 latency, throughput, and flakiness regression index are monitored in real time. Anomaly detection triggers automated rollback before users notice degradation.",
              },
              {
                icon: Zap,
                title: "Chaos-First Resilience",
                body: "Every service is subjected to fault injection, network partition simulation, and resource exhaustion before production. Resilience is a first-class feature, not an afterthought.",
              },
              {
                icon: Database,
                title: "Data Integrity Contracts",
                body: "Consumer-driven contract tests (Pact) ensure API compatibility across microservices. Schema evolution is validated automatically on every deployment.",
              },
              {
                icon: Terminal,
                title: "Deterministic Pipelines",
                body: "Test suites are hermetically sealed with Docker. Flaky tests are quarantined automatically and tracked via a flakiness regression index with variance modeling.",
              },
              {
                icon: Award,
                title: "Metrics-Driven Decisions",
                body: "Every quality decision is backed by data: mutation scores, coverage deltas, performance baselines, and defect escape rates. Gut feel is replaced by statistical confidence.",
              },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                variants={fadeInUp}
                custom={i}
                whileHover={{ y: -6, boxShadow: "0 12px 40px rgba(16,185,129,0.12)" }}
                transition={{ duration: 0.3 }}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-6 group cursor-default"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 group-hover:bg-emerald-500/20 transition-colors duration-300">
                  <card.icon className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="text-sm font-mono font-bold text-white mb-2">{card.title}</h3>
                <p className="text-xs font-mono text-zinc-500 leading-relaxed">{card.body}</p>
              </motion.div>
            ))}
          </div>

          {/* Bottom CTA */}
          <motion.div
            variants={fadeInUp}
            className="mt-16 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent p-10 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_70%)]" />
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-2 mb-4">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                  Open to Opportunities
                </span>
              </div>
              <h3 className="text-3xl font-mono font-black text-white mb-3 tracking-tight">
                Let&apos;s Build Quality Together
              </h3>
              <p className="text-sm font-mono text-zinc-400 mb-8 max-w-lg mx-auto leading-relaxed">
                {CANDIDATE_NAME} brings this methodology to every engagement at {CANDIDATE_COMPANY}.
                Reach out to discuss how rigorous quality engineering can transform your product.
              </p>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <motion.a
                  href="mailto:raoali@example.com"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-black font-mono font-bold text-sm hover:bg-emerald-400 transition-colors duration-200"
                >
                  <ExternalLink className="w-4 h-4" />
                  Get in Touch
                </motion.a>
                <motion.a
                  href="https://linkedin.com/in/rao-muhammad-ali"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl border border-zinc-700 text-zinc-300 font-mono font-bold text-sm hover:border-emerald-500/40 hover:text-emerald-400 transition-all duration-200"
                >
                  <ExternalLink className="w-4 h-4" />
                  LinkedIn Profile
                </motion.a>
              </div>
            </div>
          </motion.div>
        </motion.section>
      </div>
    </main>
  );
}