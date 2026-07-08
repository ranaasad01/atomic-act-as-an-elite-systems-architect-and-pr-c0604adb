"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { navLinks, CANDIDATE_NAME, CANDIDATE_ROLE, CANDIDATE_COMPANY } from "@/lib/data";
import { Code2 as Github, Briefcase as Linkedin, Mail, Activity, Terminal, Shield } from 'lucide-react';
import { fadeInUp, staggerContainer } from "@/lib/motion";

export default function Footer() {
  const pathname = usePathname();

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    type: string
  ) => {
    if (type === "anchor" && pathname === "/") {
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const getLinkHref = (href: string, type: string) => {
    if (type === "anchor") {
      return pathname === "/" ? href : `/${href}`;
    }
    return href;
  };

  const currentYear = 2024;

  return (
    <footer className="relative border-t border-zinc-800/60 bg-[#09090b]/80 backdrop-blur-sm mt-auto">
      {/* Top glow line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-10"
        >
          {/* Brand column */}
          <motion.div variants={fadeInUp} className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8">
                <div className="absolute inset-0 bg-emerald-500 rounded-lg opacity-20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Activity className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="absolute inset-0 rounded-lg border border-emerald-500/40" />
              </div>
              <div>
                <div className="text-sm font-mono text-emerald-400 tracking-widest uppercase">
                  QE Command Center
                </div>
                <div className="text-xs font-mono text-zinc-500 tracking-wider">
                  {CANDIDATE_NAME}
                </div>
              </div>
            </div>
            <p className="text-sm text-zinc-500 leading-relaxed font-mono max-w-xs">
              {CANDIDATE_ROLE} at {CANDIDATE_COMPANY}. Building mission-critical quality
              engineering systems that never sleep.
            </p>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono text-zinc-500">
                All systems operational
              </span>
            </div>
          </motion.div>

          {/* Navigation column */}
          <motion.div variants={fadeInUp} className="space-y-4">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Navigation
              </span>
            </div>
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={getLinkHref(link.href, link.type)}
                  onClick={(e) => handleLinkClick(e, link.href, link.type)}
                  className="text-sm font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2 group w-fit"
                >
                  <span className="text-zinc-700 group-hover:text-emerald-500 transition-colors duration-200">
                    /
                  </span>
                  {link.label}
                </Link>
              ))}
            </nav>
          </motion.div>

          {/* Contact column */}
          <motion.div variants={fadeInUp} className="space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Connect
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <a
                href="mailto:raoali@example.com"
                className="flex items-center gap-3 text-sm font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200 group"
              >
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 group-hover:border-emerald-500/40 flex items-center justify-center transition-colors duration-200">
                  <Mail className="w-3.5 h-3.5" />
                </div>
                raoali@example.com
              </a>
              <a
                href="https://linkedin.com/in/rao-muhammad-ali"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200 group"
              >
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 group-hover:border-emerald-500/40 flex items-center justify-center transition-colors duration-200">
                  <Linkedin className="w-3.5 h-3.5" />
                </div>
                LinkedIn Profile
              </a>
              <a
                href="https://github.com/rao-muhammad-ali"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200 group"
              >
                <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 group-hover:border-emerald-500/40 flex items-center justify-center transition-colors duration-200">
                  <Github className="w-3.5 h-3.5" />
                </div>
                GitHub Repository
              </a>
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom bar */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10 pt-6 border-t border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <p className="text-xs font-mono text-zinc-600">
            &copy; {currentYear} {CANDIDATE_NAME}. Quality Engineering Command Center.
          </p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-1 h-1 rounded-full bg-emerald-400" />
              <span className="text-xs font-mono text-zinc-600">
                Built with Playwright + Next.js
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1 h-1 rounded-full bg-cyan-400" />
              <span className="text-xs font-mono text-zinc-600">
                DaticsAI SQA
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}