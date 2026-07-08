"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { navLinks } from "@/lib/data";
import { Menu, X, Activity, CheckCircle, AlertCircle } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [health, setHealth] = useState(98.4);
  const [passed, setPassed] = useState(312);
  const [failed, setFailed] = useState(4);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setHealth((h) => Math.max(90, Math.min(99.9, h + (Math.random() - 0.5) * 0.4)));
      setPassed((p) => p + Math.floor(Math.random() * 3));
      setFailed((f) => (Math.random() > 0.85 ? f + 1 : f));
    }, 2800);
    return () => clearInterval(interval);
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
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#09090b]/90 backdrop-blur-xl border-b border-emerald-500/10 shadow-[0_4px_32px_rgba(16,185,129,0.06)]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-8 h-8">
                <div className="absolute inset-0 bg-emerald-500 rounded-lg opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Activity className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="absolute inset-0 rounded-lg border border-emerald-500/40 group-hover:border-emerald-500/80 transition-colors duration-300" />
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-mono text-emerald-400 tracking-widest uppercase leading-none">
                  QE Command
                </div>
                <div className="text-[10px] font-mono text-zinc-500 tracking-wider leading-none mt-0.5">
                  Rao Muhammad Ali
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={getLinkHref(link.href, link.type)}
                  onClick={(e) => handleLinkClick(e, link.href, link.type)}
                  className={`relative px-4 py-2 text-sm font-mono tracking-wide transition-all duration-200 rounded-lg group ${
                    isActive(link.href)
                      ? "text-emerald-400"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {isActive(link.href) && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 bg-emerald-500/10 border border-emerald-500/20 rounded-lg"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    {link.label}
                    {link.badge && (
                      <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full tracking-widest animate-pulse">
                        {link.badge}
                      </span>
                    )}
                  </span>
                </Link>
              ))}
            </nav>

            {/* Live Metrics Strip */}
            <div className="hidden lg:flex items-center gap-3">
              <div className="flex items-center gap-2 bg-zinc-900/60 border border-zinc-800/60 rounded-lg px-3 py-1.5">
                <div
                  className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                    health > 95 ? "bg-emerald-400" : health > 85 ? "bg-amber-400" : "bg-red-400"
                  }`}
                />
                <span className="text-[11px] font-mono text-zinc-400">
                  SYS{" "}
                  <span
                    className={`font-semibold ${
                      health > 95
                        ? "text-emerald-400"
                        : health > 85
                        ? "text-amber-400"
                        : "text-red-400"
                    }`}
                  >
                    {health.toFixed(1)}%
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2 bg-zinc-900/60 border border-zinc-800/60 rounded-lg px-3 py-1.5">
                <CheckCircle className="w-3 h-3 text-emerald-400" />
                <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                  {passed}
                </span>
                <span className="text-zinc-600 text-[11px]">/</span>
                <AlertCircle className="w-3 h-3 text-red-400" />
                <span className="text-[11px] font-mono text-red-400 font-semibold">
                  {failed}
                </span>
              </div>
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white hover:border-emerald-500/40 transition-all duration-200"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed top-16 left-0 right-0 z-40 bg-[#09090b]/95 backdrop-blur-xl border-b border-emerald-500/10 md:hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={getLinkHref(link.href, link.type)}
                  onClick={(e) => handleLinkClick(e, link.href, link.type)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-mono text-sm transition-all duration-200 ${
                    isActive(link.href)
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                  }`}
                >
                  {link.label}
                  {link.badge && (
                    <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full tracking-widest">
                      {link.badge}
                    </span>
                  )}
                </Link>
              ))}
              {/* Mobile metrics */}
              <div className="flex items-center gap-3 px-4 py-3 mt-2 border-t border-zinc-800/60">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-mono text-zinc-400">
                    SYS <span className="text-emerald-400 font-semibold">{health.toFixed(1)}%</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3 h-3 text-emerald-400" />
                  <span className="text-[11px] font-mono text-emerald-400 font-semibold">{passed}</span>
                  <span className="text-zinc-600 text-[11px]">/</span>
                  <AlertCircle className="w-3 h-3 text-red-400" />
                  <span className="text-[11px] font-mono text-red-400 font-semibold">{failed}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}