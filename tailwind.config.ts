import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
        inter: ["Inter", "sans-serif"],
      },
      colors: {
        "neon-emerald": "#10b981",
        "cyber-cyan": "#06b6d4",
        "warning-amber": "#f59e0b",
        "critical-crimson": "#ef4444",
        "dark-slate": "#09090b",
        "matrix-dark": "#030303",
      },
      animation: {
        "helix-scroll": "helix-scroll 20s linear infinite",
        orbit: "orbit 8s linear infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        ticker: "ticker-scroll 30s linear infinite",
        "spin-slow": "spin 12s linear infinite",
        "spin-reverse": "spin 8s linear infinite reverse",
      },
      keyframes: {
        "helix-scroll": {
          "0%": { transform: "translateY(0%)" },
          "100%": { transform: "translateY(-50%)" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg) translateX(60px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(60px) rotate(-360deg)" },
        },
        "pulse-glow": {
          "0%, 100%": {
            opacity: "0.4",
            boxShadow: "0 0 4px currentColor",
          },
          "50%": {
            opacity: "1",
            boxShadow: "0 0 20px currentColor, 0 0 40px currentColor",
          },
        },
        "ticker-scroll": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
