"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSelectedChain } from "@/components/chain-provider";

const CHAIN_DOT_COLORS: Record<string, string> = {
  "1": "bg-sky-400",
  "11155111": "bg-purple-400",
  "8453": "bg-blue-500",
  "42161": "bg-cyan-400",
  "137": "bg-violet-500",
};

function getChainDotColor(chainId: string): string {
  return CHAIN_DOT_COLORS[chainId] ?? "bg-[var(--primary)]";
}

/**
 * Custom glassmorphic blockchain network switcher matching the ChainPulse HUD design.
 * Replaces the native `<select>` so the menu looks sharp in both Light and Dark themes.
 */
export function ChainSwitcher() {
  const { chains, activeChain, selectedChainId, setSelectedChainId } =
    useSelectedChain();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (chains.length === 0 || !activeChain) return null;

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select blockchain network"
        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border bg-[var(--background)] text-[var(--foreground)] cursor-pointer transition-all ${
          open
            ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/20"
            : "border-[var(--border)] hover:border-[var(--primary)]"
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${getChainDotColor(activeChain.chainId)}`}
        />
        <span className="truncate max-w-[120px]">{activeChain.name}</span>
        <span className="hidden sm:inline px-1.5 py-0.5 rounded-md border border-[var(--border)] bg-[var(--card)] font-mono text-[var(--muted-foreground)]">
          {activeChain.nativeSymbol}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--muted-foreground)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available networks"
          className="absolute right-0 mt-2 w-60 p-1.5 rounded-2xl glass-card glow-border z-50"
        >
          <div className="px-2.5 py-1.5 flex items-center justify-between text-xs text-[var(--muted-foreground)] border-b border-[var(--border)] mb-1">
            <span className="font-medium">Select Network</span>
            <span className="font-mono">{chains.length} active</span>
          </div>

          <div className="space-y-0.5">
            {chains.map((chain) => {
              const isSelected = chain.chainId === selectedChainId;
              return (
                <button
                  key={chain.chainId}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedChainId(chain.chainId);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[var(--background)] border border-[var(--primary)]/50 text-[var(--foreground)] font-semibold"
                      : "border border-transparent hover:bg-[var(--background)] text-[var(--foreground)]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${getChainDotColor(chain.chainId)}`}
                    />
                    <div className="text-left min-w-0">
                      <p className="truncate leading-tight">{chain.name}</p>
                      <p className="font-mono text-[var(--muted-foreground)] leading-tight mt-0.5">
                        Chain #{chain.chainId} · {chain.nativeSymbol}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
