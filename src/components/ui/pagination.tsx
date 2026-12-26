"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  offset: number;
  limit: number;
  total?: number;
  hasNextOverride?: boolean;
  isFetching?: boolean;
  onPageChange: (nextOffset: number) => void;
}

/**
 * Reusable offset/limit pagination control.
 * Supports both exact totals (transactions/logs) and array-only endpoints (blocks).
 */
export function Pagination({
  offset,
  limit,
  total,
  hasNextOverride,
  isFetching = false,
  onPageChange,
}: PaginationProps) {
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages =
    total !== undefined ? Math.max(1, Math.ceil(total / limit)) : undefined;

  const hasPrev = offset > 0;
  const hasNext =
    hasNextOverride !== undefined
      ? hasNextOverride
      : total !== undefined
        ? offset + limit < total
        : false;

  const rangeStart = total === 0 ? 0 : offset + 1;
  const rangeEnd =
    total !== undefined ? Math.min(total, offset + limit) : offset + limit;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-[var(--border)] text-xs">
      <p className="text-[var(--muted-foreground)] font-mono tabular-nums">
        {total !== undefined
          ? `Showing ${rangeStart}–${rangeEnd} of ${total.toLocaleString()}`
          : `Page ${currentPage}`}
        {isFetching ? " · Updating..." : ""}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrev}
          onClick={() => onPageChange(Math.max(0, offset - limit))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:border-[var(--primary)] cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>

        <span className="px-2 font-mono text-[var(--muted-foreground)] tabular-nums">
          {totalPages ? `${currentPage} / ${totalPages}` : currentPage}
        </span>

        <button
          type="button"
          disabled={!hasNext}
          onClick={() => onPageChange(offset + limit)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:border-[var(--primary)] cursor-pointer transition-colors"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
