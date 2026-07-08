'use client';

import React from 'react';
import { create } from 'zustand';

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

  // Actions
  triggerChaosEvent: (type: string) => void;
  injectFault: (componentId: string) => void;
  streamTerminalLog: (log: string) => void;
  setPacketLoss: (v: number) => void;
  setJitter: (v: number) => void;
  setCpuStarvation: (v: number) => void;
  resetChaos: () => void;
  tickMetrics: () => void;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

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

// ─── Initial Values ───────────────────────────────────────────────────────────

const INITIAL_LATENCY: number[] = Array.from({ length: 20 }, (_, i) => 80 + ((i * 7 + 13) % 100));

// ─── Store ────────────────────────────────────────────────────────────────────

export const useMetricsStore = create<MetricsState>((set, get) => ({
  // Candidate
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

  // System Metrics
  systemHealth: 97.4,
  activeTestRun: true,
  p99Latency: INITIAL_LATENCY,
  passedCount: 312,
  failedCount: 4,
  terminalLogs: [],

  // Chaos
  chaosActive: false,
  packetLoss: 0,
  jitter: 0,
  cpuStarvation: 0,

  // ─── Actions ───────────────────────────────────────────────────────────────

  triggerChaosEvent: (type: string) => {
    const drop = 15 + Math.floor(Math.random() * 11); // 15–25
    const state = get();
    const newHealth = Math.max(0, state.systemHealth - drop);
    const log = `[CHAOS] Event: ${type} | Health drop: -${drop} | Health: ${newHealth.toFixed(1)}%`;
    const logs = [log, ...state.terminalLogs].slice(0, 100);
    set({
      chaosActive: true,
      systemHealth: newHealth,
      terminalLogs: logs,
    });
  },

  injectFault: (componentId: string) => {
    const state = get();
    const newHealth = Math.max(0, state.systemHealth - 10);
    const log = `[FAULT] Injected into component: ${componentId} | Health: ${newHealth.toFixed(1)}%`;
    const logs = [log, ...state.terminalLogs].slice(0, 100);
    set({
      systemHealth: newHealth,
      terminalLogs: logs,
    });
  },

  streamTerminalLog: (log: string) => {
    const state = get();
    const logs = [log, ...state.terminalLogs].slice(0, 100);
    set({ terminalLogs: logs });
  },

  setPacketLoss: (v: number) => {
    const state = get();
    const newHealth = recalcHealth(state.systemHealth, v, state.jitter, state.cpuStarvation);
    set({ packetLoss: v, systemHealth: newHealth });
  },

  setJitter: (v: number) => {
    const state = get();
    const newHealth = recalcHealth(state.systemHealth, state.packetLoss, v, state.cpuStarvation);
    set({ jitter: v, systemHealth: newHealth });
  },

  setCpuStarvation: (v: number) => {
    const state = get();
    const newHealth = recalcHealth(state.systemHealth, state.packetLoss, state.jitter, v);
    set({ cpuStarvation: v, systemHealth: newHealth });
  },

  resetChaos: () => {
    set({
      chaosActive: false,
      packetLoss: 0,
      jitter: 0,
      cpuStarvation: 0,
      systemHealth: 97.4,
    });
  },

  tickMetrics: () => {
    const state = get();

    // Push new latency value, keep last 20
    const newLatencyValue = poissonLatency(12);
    const newLatency = [...state.p99Latency, newLatencyValue].slice(-20);

    // Increment passed by 0–3
    const passedIncrement = Math.floor(Math.random() * 4);
    const newPassed = state.passedCount + passedIncrement;

    // Occasionally increment failed (~10% chance)
    const newFailed = Math.random() < 0.1 ? state.failedCount + 1 : state.failedCount;

    // Recalculate health based on chaos params
    const baseHealth = state.chaosActive ? state.systemHealth : Math.min(100, state.systemHealth + 0.05);
    const newHealth = recalcHealth(baseHealth, state.packetLoss, state.jitter, state.cpuStarvation);

    set({
      p99Latency: newLatency,
      passedCount: newPassed,
      failedCount: newFailed,
      systemHealth: newHealth,
    });
  },
}));

// ─── MetricsProvider (passthrough — Zustand is global) ────────────────────────

export default function MetricsProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
