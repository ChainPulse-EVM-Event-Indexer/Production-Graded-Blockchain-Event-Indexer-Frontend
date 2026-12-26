"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Hydration-safe Light/Dark theme toggle powered by `next-themes`.
 * Uses `useSyncExternalStore` to avoid SSR mismatch without setState-in-effect warnings.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isDark = mounted && resolvedTheme === "dark";
  const label = mounted
    ? isDark
      ? "Switch to light theme"
      : "Switch to dark theme"
    : "Toggle theme";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)] shrink-0 cursor-pointer transition-colors"
      aria-label={label}
      title={label}
    >
      {mounted ? (
        isDark ? (
          <>
            <Sun className="w-3.5 h-3.5" />
            <span>Light</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5" />
            <span>Dark</span>
          </>
        )
      ) : (
        <span className="w-10 text-center">Theme</span>
      )}
    </button>
  );
}
