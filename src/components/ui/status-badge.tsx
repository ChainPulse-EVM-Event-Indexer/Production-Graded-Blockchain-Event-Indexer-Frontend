import type { ReactNode } from "react";

type BadgeTone = "success" | "warning" | "error" | "info" | "neutral";

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: "text-[var(--success)]",
  warning: "text-[var(--warning)]",
  error: "text-[var(--error)]",
  info: "text-[var(--primary)]",
  neutral: "text-[var(--muted-foreground)]",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  success: "bg-[var(--success)]",
  warning: "bg-[var(--warning)]",
  error: "bg-[var(--error)]",
  info: "bg-[var(--primary)]",
  neutral: "bg-[var(--muted-foreground)]",
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  pulse?: boolean;
  children: ReactNode;
}

/** Compact pill badge using semantic theme tokens for Light & Dark readability. */
export function StatusBadge({
  tone = "neutral",
  pulse = false,
  children,
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border border-[var(--border)] bg-[var(--background)] ${TONE_CLASSES[tone]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${DOT_CLASSES[tone]} ${
          pulse ? "animate-pulse" : ""
        }`}
      />
      <span>{children}</span>
    </span>
  );
}
