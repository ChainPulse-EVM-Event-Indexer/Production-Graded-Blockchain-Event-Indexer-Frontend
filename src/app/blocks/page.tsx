"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useSelectedChain } from "@/components/chain-provider";
import { CopyButton } from "@/components/ui/copy-button";
import {
  EmptyState,
  ErrorBanner,
  SkeletonRows,
} from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { DEFAULT_POLL_INTERVAL_MS, useBlocks } from "@/hooks/useIndexer";
import {
  calcBlockCapacity,
  formatGweiValue,
  formatNumber,
  formatRelativeTime,
  truncateHex,
} from "@/lib/format";

const PAGE_LIMIT = 15;

function BlocksListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const offset = Math.max(0, Number(searchParams.get("offset") ?? "0") || 0);
  const { selectedChainId, activeChain } = useSelectedChain();

  const blocksQuery = useBlocks(
    { offset, limit: PAGE_LIMIT, chainId: selectedChainId },
    offset === 0 ? DEFAULT_POLL_INTERVAL_MS : false,
  );
  const blocks = blocksQuery.data ?? [];

  const handlePageChange = (nextOffset: number) => {
    router.push(nextOffset > 0 ? `/blocks?offset=${nextOffset}` : "/blocks");
  };

  return (
    <div className="space-y-5">
      <section className="p-5 rounded-2xl glass-card glow-border flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-base font-bold">Block Stream (Verified Batches)</h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Newest canonical {activeChain?.name ?? "EVM"} blocks indexed by
            ChainPulse. Click any block number to inspect its transfers and
            emitted event receipts.
          </p>
        </div>
        {offset === 0 && (
          <StatusBadge tone="success" pulse>
            Live · Auto-updates every 4s
          </StatusBadge>
        )}
      </section>

      {blocksQuery.isError && (
        <ErrorBanner
          message={blocksQuery.error.message}
          onRetry={() => void blocksQuery.refetch()}
        />
      )}

      <section className="rounded-2xl glass-card border border-[var(--border)] overflow-hidden">
        {blocksQuery.isLoading ? (
          <SkeletonRows rows={10} />
        ) : blocks.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No blocks found at this page"
              description="Try returning to the first page to see the most recently indexed canonical blocks."
              actionLabel="Go to Page 1"
              onAction={() => handlePageChange(0)}
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] bg-[var(--background)]">
                    <th className="py-2.5 px-4 font-medium">Block #</th>
                    <th className="py-2.5 px-4 font-medium">Recorded</th>
                    <th className="py-2.5 px-4 font-medium">Block Hash</th>
                    <th className="py-2.5 px-4 font-medium">Base Fee</th>
                    <th className="py-2.5 px-4 font-medium">Capacity Load</th>
                    <th className="py-2.5 px-4 font-medium text-right">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {blocks.map((block) => {
                    const capacity = calcBlockCapacity(
                      block.gasUsed,
                      block.gasLimit,
                    );
                    return (
                      <tr
                        key={block.id}
                        className="hover:bg-[var(--background)] transition-colors"
                      >
                        <td className="py-3 px-4 font-mono whitespace-nowrap">
                          <Link
                            href={`/blocks/${block.blockNumber}`}
                            className="text-[var(--link)] font-bold hover:underline"
                          >
                            #{formatNumber(block.blockNumber)}
                          </Link>
                        </td>
                        <td className="py-3 px-4 text-[var(--muted-foreground)] whitespace-nowrap">
                          {formatRelativeTime(block.blockTimestamp)}
                        </td>
                        <td className="py-3 px-4 font-mono whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <span>{truncateHex(block.blockHash)}</span>
                            <CopyButton value={block.blockHash} />
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono whitespace-nowrap">
                          {formatGweiValue(block.baseFeePerGas)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 rounded-full bg-[var(--background)] border border-[var(--border)] overflow-hidden">
                              <div
                                className="h-full pulse-bar"
                                style={{ width: `${capacity}%` }}
                              />
                            </div>
                            <span className="font-mono tabular-nums">
                              {capacity}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <StatusBadge
                            tone={block.isCanonical ? "success" : "warning"}
                          >
                            {block.isCanonical ? "Verified" : "Orphaned"}
                          </StatusBadge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              offset={offset}
              limit={PAGE_LIMIT}
              hasNextOverride={blocks.length === PAGE_LIMIT}
              isFetching={blocksQuery.isFetching}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>
    </div>
  );
}

export default function BlocksPage() {
  return (
    <Suspense fallback={<SkeletonRows rows={10} />}>
      <BlocksListContent />
    </Suspense>
  );
}
