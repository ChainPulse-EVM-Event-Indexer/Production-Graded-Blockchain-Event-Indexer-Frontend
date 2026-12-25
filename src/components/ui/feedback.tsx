"use client";

import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

/** Shimmer skeleton placeholder for tabular data while loading. */
export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-[var(--border)]">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="px-4 py-3.5 flex items-center gap-4">
          <div className="h-4 w-24 rounded bg-[var(--background)] animate-pulse" />
          <div className="h-4 w-20 rounded bg-[var(--background)] animate-pulse" />
          <div className="h-4 flex-1 rounded bg-[var(--background)] animate-pulse" />
          <div className="h-4 w-16 rounded bg-[var(--background)] animate-pulse" />
        </div>
      ))}
    </div>
  );
}

/** Shimmer skeleton placeholder for card lists (Event Radar). */
export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="p-4 rounded-2xl glass-card border border-[var(--border)] space-y-3"
        >
          <div className="flex justify-between gap-2">
            <div className="h-5 w-44 rounded bg-[var(--background)] animate-pulse" />
            <div className="h-4 w-28 rounded bg-[var(--background)] animate-pulse" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="h-16 rounded-xl bg-[var(--background)] animate-pulse" />
            <div className="h-16 rounded-xl bg-[var(--background)] animate-pulse" />
            <div className="h-16 rounded-xl bg-[var(--background)] animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Friendly empty state card with an optional reset action button. */
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="p-8 rounded-2xl glass-card border border-[var(--border)] text-center space-y-2.5">
      <Inbox className="w-8 h-8 mx-auto text-[var(--muted-foreground)]" />
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="text-xs text-[var(--muted-foreground)] max-w-md mx-auto">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 px-4 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] cursor-pointer transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

/** Consistent error banner shown when the backend API is unreachable or returns an error. */
export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="p-4 rounded-2xl glass-card border border-[var(--error)] flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertTriangle className="w-4 h-4 text-[var(--error)] shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="font-semibold text-[var(--error)]">
            Could not load live data
          </p>
          <p className="text-[var(--muted-foreground)] break-words mt-0.5">
            {message}
          </p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium hover:border-[var(--primary)] cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}
