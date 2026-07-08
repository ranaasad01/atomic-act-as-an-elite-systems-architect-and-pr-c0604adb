'use client';

import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';

// ─── State Shape ─────────────────────────────────────────────────────────────

export interface MetricsState {
  // Candidate
  name: string;
  title: string;
  company: string;
  contact: { phone: string; email: string; location: string };
  summary: string;

  // System Metrics
  systemHealth: number;
  activeTestRun: boolean;
  p99Latency: number[];
  passedCount: number;
  failedCount: number;
  terminalLogs: string[];

  // Chaos
  chaosActive: boolean;
  packetLoss: number;
  jitter: number;
  cpuStarvation: number;
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export type MetricsAction =
  | { type: 'TRIGGER_CHAOS_EVENT'; payload: string }
  | { type: 'INJECT_FAULT'; payload: string }
  | { type: 'STREAM_TERMINAL_LOG'; payload: string }
  | { type: 'SET_PACKET_LOSS'; payload: number }
  | { type: 'SET_JITTER'; payload: number }
  | { type: 'SET_CPU_STARVATION'; payload: number }
  | { type: 'RESET_CHAOS' }
  | { type: 'TICK_METRICS' };

// ─── Initial State ────────────────────────────────────────────────────────────

function generateInitialLatency(): number[] {
  return Array.from({ length: 20 }, () => Math.floor(80 + Math.random() * 100));
}

const INITIAL_STATE: MetricsState = {
  name: 'Rao Muhammad Ali',
  title: 'Software Quality Assurance Engineer',
  company: 'DaticsAI',
  contact: {
    phone: '(+92) 300-7228384',
    email: 'raomali005@gmail.com',
    location: 'Lahore, Pakistan',
  },
  summary:
    'SQA Engineer skilled in modern testing techniques across the entire Software Development Lifecycle (SDLC). Experienced in functional, regression, usability, compatibility, exploratory, and performance testing using Postman, JMeter, and Playwright. Currently at DaticsAI, leading quality engineering for the Veridat Data Marketplace — validating API behavior, data integrity, E2E flows, security, and real-time workflows.',

  systemHealth: 97.4,
  activeTestRun: true,
  p99Latency: generateInitialLatency(),
  passedCount: 312,
  failedCount: 4,
  terminalLogs: [],

  chaosActive: false,
  packetLoss: 0,
  jitter: 0,
  cpuStarvation: 0,
};

// ─── Health Calculator ────────────────────────────────────────────────────────

function recalcHealth(
  base: number,
  packetLoss: number,
  jitter: number,
  cpuStarvation: number
): number {
  const plPenalty = packetLoss * 0.3;
  const jitterPenalty = (jitter / 500) * 15;
  const cpuPenalty = cpuStarvation * 0.2;
  const health = base - plPenalty - jitterPenalty - cpuPenalty;
  return Math.max(0, Math.min(100, health));
}

// ─── Poisson RNG ──────────────────────────────────────────────────────────────

function poissonLatency(lambda: number): number {
  // Knuth algorithm
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return (k - 1) * 8 + 80; // scale to ms range 80–~200
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

function metricsReducer(state: MetricsState, action: MetricsAction): MetricsState {
  switch (action.type) {
    case 'TRIGGER_CHAOS_EVENT': {
      const drop = 5 + Math.floor(Math.random() * 11); // 5–15
      const newHealth = Math.max(0, state.systemHealth - drop);
      const log = `[CHAOS] ${new Date().toISOString()} | Event: ${action.payload} | Health drop: -${drop.toFixed(1)} | Health: ${newHealth.toFixed(1)}%`;
      const logs = [...state.terminalLogs, log].slice(-200);
      return {
        ...state,
        chaosActive: true,
        systemHealth: newHealth,
        terminalLogs: logs,
      };
    }

    case 'INJECT_FAULT': {
      const newLatency = state.p99Latency.map((v) => {
        if (Math.random() > 0.5) {
          const multiplier = 3 + Math.random() * 2; // 3x–5x
          return Math.round(v * multiplier);
        }
        return v;
      });
      const drop = 8 + Math.floor(Math.random() * 8);
      const newHealth = Math.max(0, state.systemHealth - drop);
      const log = `[FAULT] ${new Date().toISOString()} | Component: ${action.payload} | Latency distorted | Health: ${newHealth.toFixed(1)}%`;
      const logs = [...state.terminalLogs, log].slice(-200);
      return {
        ...state,
        p99Latency: newLatency,
        systemHealth: newHealth,
        terminalLogs: logs,
      };
    }

    case 'STREAM_TERMINAL_LOG': {
      const logs = [...state.terminalLogs, action.payload].slice(-200);
      return { ...state, terminalLogs: logs };
    }

    case 'SET_PACKET_LOSS': {
      const packetLoss = Math.max(0, Math.min(100, action.payload));
      const health = recalcHealth(97.4, packetLoss, state.jitter, state.cpuStarvation);
      return { ...state, packetLoss, systemHealth: health };
    }

    case 'SET_JITTER': {
      const jitter = Math.max(0, Math.min(500, action.payload));
      const health = recalcHealth(97.4, state.packetLoss, jitter, state.cpuStarvation);
      return { ...state, jitter, systemHealth: health };
    }

    case 'SET_CPU_STARVATION': {
      const cpuStarvation = Math.max(0, Math.min(100, action.payload));
      const health = recalcHealth(97.4, state.packetLoss, state.jitter, cpuStarvation);
      return { ...state, cpuStarvation, systemHealth: health };
    }

    case 'RESET_CHAOS': {
      const log = `[RESET] ${new Date().toISOString()} | Chaos parameters cleared | Restoring health toward 97.4%`;
      const logs = [...state.terminalLogs, log].slice(-200);
      return {
        ...state,
        chaosActive: false,
        packetLoss: 0,
        jitter: 0,
        cpuStarvation: 0,
        systemHealth: 97.4,
        p99Latency: generateInitialLatency(),
        terminalLogs: logs,
      };
    }

    case 'TICK_METRICS': {
      // Shift latency window and add new Poisson-based value
      const newVal = poissonLatency(14); // lambda=14 → ~80–200ms range
      const newLatency = [...state.p99Latency.slice(1), newVal];

      // Increment passedCount by 0–3
      const passedInc = Math.floor(Math.random() * 4);
      const passedCount = state.passedCount + passedInc;

      // Occasionally increment failedCount (~8% chance)
      const failedCount =
        Math.random() < 0.08 ? state.failedCount + 1 : state.failedCount;

      // Slight health drift (±0.1) when no chaos
      let systemHealth = state.systemHealth;
      if (!state.chaosActive && state.packetLoss === 0 && state.jitter === 0 && state.cpuStarvation === 0) {
        systemHealth = Math.max(
          90,
          Math.min(99.9, systemHealth + (Math.random() - 0.48) * 0.2)
        );
      }

      return {
        ...state,
        p99Latency: newLatency,
        passedCount,
        failedCount,
        systemHealth,
      };
    }

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface MetricsContextValue {
  state: MetricsState;
  triggerChaosEvent: (type: string) => void;
  injectFault: (componentId: string) => void;
  streamTerminalLog: (log: string) => void;
  setPacketLoss: (v: number) => void;
  setJitter: (v: number) => void;
  setCpuStarvation: (v: number) => void;
  resetChaos: () => void;
  tickMetrics: () => void;
}

const MetricsContext = createContext<MetricsContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function MetricsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(metricsReducer, INITIAL_STATE);

  const triggerChaosEvent = (type: string) =>
    dispatch({ type: 'TRIGGER_CHAOS_EVENT', payload: type });

  const injectFault = (componentId: string) =>
    dispatch({ type: 'INJECT_FAULT', payload: componentId });

  const streamTerminalLog = (log: string) =>
    dispatch({ type: 'STREAM_TERMINAL_LOG', payload: log });

  const setPacketLoss = (v: number) =>
    dispatch({ type: 'SET_PACKET_LOSS', payload: v });

  const setJitter = (v: number) =>
    dispatch({ type: 'SET_JITTER', payload: v });

  const setCpuStarvation = (v: number) =>
    dispatch({ type: 'SET_CPU_STARVATION', payload: v });

  const resetChaos = () => dispatch({ type: 'RESET_CHAOS' });

  const tickMetrics = () => dispatch({ type: 'TICK_METRICS' });

  // Start interval on mount
  useEffect(() => {
    const id = setInterval(() => {
      dispatch({ type: 'TICK_METRICS' });
    }, 2000);
    return () => clearInterval(id);
  }, []);

  const value: MetricsContextValue = {
    state,
    triggerChaosEvent,
    injectFault,
    streamTerminalLog,
    setPacketLoss,
    setJitter,
    setCpuStarvation,
    resetChaos,
    tickMetrics,
  };

  return (
    React.createElement(MetricsContext.Provider, { value }, children)
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useMetricsStore(): MetricsContextValue {
  const ctx = useContext(MetricsContext);
  if (!ctx) {
    throw new Error('useMetricsStore must be used within a MetricsProvider');
  }
  return ctx;
}
