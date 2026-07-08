"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { navLinks } from "@/lib/data";
import { Menu, X, Activity, CheckCircle, XCircle } from 'lucide-react';
import { useMetricsStore } from "@/store/useMetricsStore";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Live metrics from global store
  const systemHealth = useMetricsStore((s) => s.systemHealth);
  const passedCount = useMetricsStore((s) => s.passedCount);
  const failedCount = useMetricsStore((s) => s.failedCount);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    type: string
  ) => {
    if (type === "anchor") {
      if (pathname === "/") {
        e.preventDefault();
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }
    }
    setMobileOpen(false);
  };

  const getLinkHref = (href: string, type: string) => {
    if (type === "anchor") {
      return pathname === "/" ? href : `/${href}`;
    }
    return href;
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 z-50"
      >
        {/* Main bar */}
        <div
          className={`transition-all duration-300 ${
            scrolled
              ? "bg-[#09090b]/90 backdrop-blur-xl border-b border-emerald-500/10 shadow-[0_4px_32px_rgba(16,185,129,0.06)]"
              : "bg-[#09090b]/80 backdrop-blur-md border-b border-emerald-500/5"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">

              {/* ── LEFT: Logo ── */}
              <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
                <div className="relative w-8 h-8">
                  <div className="absolute inset-0 bg-emerald-500 rounded-lg opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="absolute inset-0 rounded-lg border border-emerald-500/40 group-hover:border-emerald-500/80 transition-colors duration-300" />
                </div>
                <div className="hidden sm:block">
                  <div className="text-xs font-mono text-emerald-400 tracking-widest uppercase leading-none">
                    QE Command Center
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 tracking-wider leading-none mt-0.5">
                    Rao Muhammad Ali
                  </div>
                </div>
              </Link>

              {/* ── CENTER: Desktop Nav ── */}
              <nav className="hidden md:flex items-center gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={getLinkHref(link.href, link.type)}
                    onClick={(e) => handleLinkClick(e, link.href, link.type)}
                    className={`relative px-4 py-2 text-xs font-mono tracking-widest uppercase transition-all duration-200 rounded-lg group ${
                      isActive(link.href)
                        ? "text-emerald-400"
                        : "text-zinc-400 hover:text-emerald-300"
                    }`}
                  >
                    {/* Active underline */}
                    {isActive(link.href) && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 bg-emerald-500/10 rounded-lg border border-emerald-500/30"
                        transition={{ type: "spring", stiffness: 100, damping: 15 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {link.label}
                      {link.badge && (
                        <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 leading-none">
                          {link.badge}
                        </span>
                      )}
                    </span>
                  </Link>
                ))}
              </nav>

              {/* ── RIGHT: Live Status Bar ── */}
              <div className="hidden md:flex items-center gap-3 flex-shrink-0">
                {/* System Health */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                  {/* Pulsing dot */}
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 tracking-widest whitespace-nowrap">
                    SYS HEALTH: {systemHealth.toFixed(1)}%
                  </span>
                </div>

                {/* Passed */}
                <div className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                  <CheckCircle className="w-3 h-3 text-emerald-400" />
                  <span className="text-[10px] font-mono text-emerald-400 tracking-widest">
                    {passedCount}
                  </span>
                </div>

                {/* Failed */}
                <div className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-red-500/5 border border-red-500/20">
                  <XCircle className="w-3 h-3 text-red-400" />
                  <span className="text-[10px] font-mono text-red-400 tracking-widest">
                    {failedCount}
                  </span>
                </div>

                {/* Mobile hamburger (shown at md breakpoint edge) */}
              </div>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen((o) => !o)}
                className="md:hidden p-2 rounded-lg border border-zinc-700/50 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/40 transition-colors duration-200"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* ── Animated emerald progress bar (system health) ── */}
          <div className="h-[2px] w-full bg-zinc-800/60 relative overflow-hidden">
            <motion.div
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-emerald-400"
              style={{ boxShadow: "0 0 8px rgba(16,185,129,0.6)" }}
              animate={{ width: `${systemHealth}%` }}
              transition={{ type: "spring", stiffness: 60, damping: 20 }}
            />
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="md:hidden bg-[#09090b]/95 backdrop-blur-xl border-b border-emerald-500/10"
            >
              <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={getLinkHref(link.href, link.type)}
                    onClick={(e) => handleLinkClick(e, link.href, link.type)}
                    className={`flex items-center justify-between px-4 py-3 rounded-lg font-mono text-xs tracking-widest uppercase transition-all duration-200 ${
                      isActive(link.href)
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                        : "text-zinc-400 hover:text-emerald-300 hover:bg-zinc-800/50"
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                ))}

                {/* Mobile status row */}
                <div className="mt-3 pt-3 border-t border-zinc-800/60 flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 tracking-widest">
                      SYS HEALTH: {systemHealth.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-emerald-400" />
                    <span className="text-[10px] font-mono text-emerald-400">{passedCount}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <XCircle className="w-3 h-3 text-red-400" />
                    <span className="text-[10px] font-mono text-red-400">{failedCount}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Spacer so content doesn't hide under fixed header */}
      <div className="h-16" />
    </>
  );
}
