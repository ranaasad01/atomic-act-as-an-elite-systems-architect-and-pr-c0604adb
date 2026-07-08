import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LocaleProvider from "@/components/LocaleProvider";
import LanguageToggle from "@/components/LanguageToggle";
import MetricsProvider from "@/store/useMetricsStore";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  formatDetection: { telephone: false, date: false, email: false, address: false },
  title: "Rao Muhammad Ali — Quality Engineering Command Center",
  description:
    "SQA Engineer at DaticsAI. Hyper-complex quality engineering portfolio featuring 3D telemetry, chaos engineering, and full-stack test automation expertise.",
  keywords: [
    "SQA Engineer",
    "Quality Engineering",
    "Test Automation",
    "Playwright",
    "JMeter",
    "DaticsAI",
    "Rao Muhammad Ali",
  ],
  authors: [{ name: "Rao Muhammad Ali" }],
  openGraph: {
    title: "Rao Muhammad Ali — Quality Engineering Command Center",
    description: "SQA Engineer at DaticsAI. Mission-critical quality engineering portfolio.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#09090b] text-white antialiased font-inter overflow-x-hidden">
        <MetricsProvider>
          <LocaleProvider>
            {/* Grid matrix overlay */}
            <div
              className="fixed inset-0 pointer-events-none z-0"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)
                `,
                backgroundSize: "40px 40px",
              }}
            />
            {/* Ambient glow */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none z-0" />
            <div className="fixed bottom-0 right-0 w-[600px] h-[400px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none z-0" />

            <div className="relative z-10 flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
            <LanguageToggle />
          </LocaleProvider>
        </MetricsProvider>
      </body>
    </html>
  );
}
