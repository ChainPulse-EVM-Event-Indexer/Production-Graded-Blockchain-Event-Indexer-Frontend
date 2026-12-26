"use client";

import {
  Activity,
  ArrowRightLeft,
  Blocks,
  LayoutDashboard,
  Radio,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { isAddress } from "viem";
import { ChainSwitcher } from "@/components/chain-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { useHealth } from "@/hooks/useIndexer";

const NAV_ITEMS = [
  { href: "/", label: "Mission Control", icon: LayoutDashboard },
  { href: "/logs", label: "Event Radar", icon: Radio },
  { href: "/transactions", label: "Transfers & Calls", icon: ArrowRightLeft },
  { href: "/blocks", label: "Block Stream", icon: Blocks },
] as const;

const TX_HASH_REGEX = /^0x[a-fA-F0-9]{64}$/;
const BLOCK_NUMBER_REGEX = /^\d+$/;

function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Sticky top command bar with branding, live telemetry status, smart search,
 * Light/Dark toggle, navigation rail, backend health pills, and a dismissible
 * plain-English guide for visitors new to Ethereum.
 */
export function CommandHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [searchHint, setSearchHint] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(true);

  const { data: health, isError: healthError } = useHealth();

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setSearchHint(null);

    if (BLOCK_NUMBER_REGEX.test(trimmed)) {
      router.push(`/blocks/${trimmed}`);
      setQuery("");
      return;
    }

    if (TX_HASH_REGEX.test(trimmed)) {
      router.push(`/transactions/${trimmed}`);
      setQuery("");
      return;
    }

    if (isAddress(trimmed)) {
      router.push(`/logs?address=${trimmed}`);
      setQuery("");
      return;
    }

    setSearchHint(
      "Enter a block number (e.g. 22014892), a 66-character receipt ID (0x...), or a 42-character wallet/app address (0x...).",
    );
  };

  const dbUp = !healthError && health?.database === "up";
  const redisUp = !healthError && health?.redis === "up";

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--border)] glass-card">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 min-w-0 group">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-[var(--border)] bg-[#070b14] shrink-0 shadow-sm">
              <Image
                src="/chainpulse-logo.png"
                alt="ChainPulse logo"
                width={40}
                height={40}
                className="w-full h-full object-cover"
                priority
              />
              <span
                className={`absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#070b14] ${
                  dbUp && redisUp
                    ? "bg-[var(--success)]"
                    : "bg-[var(--warning)]"
                }`}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-wide uppercase">
                  ChainPulse
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border border-[var(--border)] bg-[var(--background)]">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      dbUp && redisUp
                        ? "bg-[var(--success)] animate-pulse"
                        : "bg-[var(--warning)]"
                    }`}
                  />
                  <span>{dbUp && redisUp ? "Live Telemetry" : "Checking"}</span>
                </span>
              </div>
              <p className="text-xs text-[var(--muted-foreground)] truncate">
                Simple Ethereum Activity &amp; Event Radar
              </p>
            </div>
          </Link>

          {/* Smart Search + Chain Switch + Theme Switch */}
          <div className="w-full sm:w-auto flex flex-wrap sm:flex-nowrap items-center gap-2">
            <ChainSwitcher />

            <form
              onSubmit={handleSearch}
              className="flex-1 sm:w-[320px] flex items-center gap-2 min-w-0"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (searchHint) setSearchHint(null);
                  }}
                  placeholder="Paste wallet, receipt ID, or block #..."
                  className="w-full pl-8 pr-12 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] absolute right-2 top-1/2 -translate-y-1/2 bg-[var(--card)]">
                  ⌘K
                </span>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-[var(--primary-foreground)] hover:opacity-90 shrink-0 cursor-pointer shadow-sm"
              >
                Scan
              </button>
            </form>

            <ThemeToggle />
          </div>
        </div>

        {/* Navigation Rail + System Health Pills */}
        <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]">
          <nav
            className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap py-2"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActiveRoute(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
                    active
                      ? "font-semibold bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-[var(--primary-foreground)] shadow-sm"
                      : "font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--background)]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)]">
              <span
                className={`w-2 h-2 rounded-full ${
                  dbUp ? "bg-[var(--success)]" : "bg-[var(--error)]"
                }`}
              />
              DB Core: {health ? (dbUp ? "Online" : "Offline") : "—"}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)]">
              <Activity className="w-3 h-3 text-[var(--muted-foreground)]" />
              Queue: {health ? (redisUp ? "Active" : "Offline") : "—"}
            </span>
          </div>
        </div>
      </header>

      {/* Search Feedback Toast */}
      {searchHint && (
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="px-4 py-2.5 rounded-xl glass-card border border-[var(--warning)] text-xs flex items-center justify-between gap-3">
            <span>{searchHint}</span>
            <button
              type="button"
              onClick={() => setSearchHint(null)}
              className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer shrink-0"
              aria-label="Dismiss search tip"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Beginner Quick Guide */}
      {showGuide && (
        <div className="w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="px-4 py-2.5 rounded-xl glass-card border border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-[var(--muted-foreground)]">
              <span className="font-semibold text-[var(--foreground)]">
                Quick Guide:
              </span>{" "}
              <span className="text-[var(--foreground)] font-medium">Block</span>{" "}
              = verified batch of actions ·{" "}
              <span className="text-[var(--foreground)] font-medium">
                Transaction
              </span>{" "}
              = transfer or app click ·{" "}
              <span className="text-[var(--foreground)] font-medium">Event</span>{" "}
              = digital receipt emitted by an app.
            </p>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="text-[var(--link)] hover:underline cursor-pointer shrink-0 font-medium"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
