import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { CommandHeader } from "@/components/command-header";
import { Providers } from "@/components/providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ChainPulse — Simple Ethereum Activity & Event Radar",
  description:
    "A futuristic, easy-to-understand EVM blockchain explorer and live event indexer dashboard.",
  icons: {
    icon: "/chainpulse-logo.png",
    apple: "/chainpulse-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col hud-grid bg-[var(--background)] text-[var(--foreground)]">
        <Providers>
          <Suspense fallback={<div className="h-[112px] border-b border-[var(--border)] glass-card" />}>
            <CommandHeader />
          </Suspense>
          <main className="w-full px-4 sm:px-6 lg:px-8 py-5 flex-1">
            {children}
          </main>
          <footer className="border-t border-[var(--border)] glass-card mt-8">
            <div className="w-full px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
              <span>ChainPulse · Production-Grade Blockchain Event Indexer</span>
              <span>Human-readable EVM telemetry · Light &amp; Dark ready</span>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
