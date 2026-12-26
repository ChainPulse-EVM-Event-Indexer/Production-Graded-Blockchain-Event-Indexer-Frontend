"use client";

import { ArrowRight, Pause, Play, RefreshCw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useSelectedChain } from "@/components/chain-provider";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState, ErrorBanner, SkeletonRows } from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  DEFAULT_POLL_INTERVAL_MS,
  useAllCheckpoints,
  useBlocks,
  useCheckpoint,
  useHealth,
} from "@/hooks/useIndexer";
import {
  calcBlockCapacity,
  formatNumber,
  formatRelativeTime,
  truncateHex,
} from "@/lib/format";

/**
 * Live Mission Control Dashboard (`/`):
 * Displays real-time indexer sync progress, a visual linked block-chain strip,
 * 4 telemetry KPI cards, and the latest verified blocks table.
 */
export function MissionControl() {
  const [autoStream, setAutoStream] = useState(true);
  const pollInterval = autoStream ? DEFAULT_POLL_INTERVAL_MS : false;

  const { chains, selectedChainId, activeChain, setSelectedChainId } =
    useSelectedChain();

  const healthQuery = useHealth(pollInterval);
  const checkpointQuery = useCheckpoint(selectedChainId, pollInterval);
  const allCheckpointsQuery = useAllCheckpoints(pollInterval);
  const blocksQuery = useBlocks(
    { limit: 10, offset: 0, chainId: selectedChainId },
    pollInterval,
  );

  const checkpoint = checkpointQuery.data;
  const allCheckpoints = allCheckpointsQuery.data ?? [];
  const blocks = blocksQuery.data ?? [];
  const chainPreview = blocks.slice(0, 5);

  const chainName =
    checkpoint?.chainName ?? activeChain?.name ?? "Ethereum";

  const blocksBehindNum =
    checkpoint?.blocksBehind !== null && checkpoint?.blocksBehind !== undefined
      ? Number(checkpoint.blocksBehind)
      : null;

  const isSynced = blocksBehindNum === 0;
  const syncPercent =
    checkpoint && blocksBehindNum !== null && checkpoint.latestBlock !== "0"
      ? blocksBehindNum === 0
        ? 100
        : Math.max(
            6,
            Math.min(
              99,
              Math.round(
                ((Number(checkpoint.latestBlock) - blocksBehindNum) /
                  Number(checkpoint.latestBlock)) *
                  100,
              ),
            ),
          )
      : 0;

  const allHealthy =
    healthQuery.data?.database === "up" && healthQuery.data?.redis === "up";

  const handleManualRefresh = () => {
    void healthQuery.refetch();
    void checkpointQuery.refetch();
    void allCheckpointsQuery.refetch();
    void blocksQuery.refetch();
  };

  return (
    <div className="space-y-5">
      {/* Error banners when backend is unreachable */}
      {(checkpointQuery.isError || blocksQuery.isError) && (
        <ErrorBanner
          message={
            checkpointQuery.error?.message ??
            blocksQuery.error?.message ??
            "Unable to reach the indexer backend at http://localhost:3000/api/v1."
          }
          onRetry={handleManualRefresh}
        />
      )}

      {/* Futuristic Sync Hero HUD */}
      <section className="relative overflow-hidden p-5 rounded-2xl glass-card glow-border aura-hero space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {checkpoint ? (
                isSynced ? (
                  <StatusBadge tone="success" pulse>
                    SYNCED IN REAL TIME
                  </StatusBadge>
                ) : blocksBehindNum !== null ? (
                  <StatusBadge tone="warning" pulse>
                    CATCHING UP · {formatNumber(blocksBehindNum)} BEHIND
                  </StatusBadge>
                ) : (
                  <StatusBadge tone="info" pulse>
                    WAITING FOR FIRST BLOCK
                  </StatusBadge>
                )
              ) : (
                <StatusBadge tone="neutral" pulse>
                  CONNECTING TO INDEXER
                </StatusBadge>
              )}

              <span className="text-xs font-mono text-[var(--muted-foreground)]">
                CHAIN #{checkpoint?.chainId ?? selectedChainId ?? "1"} ·{" "}
                {(
                  checkpoint?.chainName ??
                  activeChain?.name ??
                  "ETHEREUM"
                ).toUpperCase()}
              </span>
            </div>

            <h1 className="text-base sm:text-lg font-bold tracking-tight">
              Live Multi-Chain Indexer &amp; Event Radar
            </h1>
            <p className="text-xs text-[var(--muted-foreground)] max-w-3xl">
              Automatically tracks every new {chainName} batch (block), verifies
              chain integrity against reorganizations, and turns raw blockchain
              data into easy-to-read activity.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleManualRefresh}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-medium cursor-pointer hover:border-[var(--primary)] transition-colors"
              title="Refresh now"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  checkpointQuery.isFetching || blocksQuery.isFetching
                    ? "animate-spin text-[var(--primary)]"
                    : ""
                }`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoStream((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-semibold cursor-pointer hover:border-[var(--primary)] transition-colors"
            >
              {autoStream ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[var(--success)]" />
                  <span>Auto-Stream: ON</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                  <span>Auto-Stream: PAUSED</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Animated Sync Progress Bar */}
        <div className="space-y-2">
          <div className="relative w-full h-2 rounded-full bg-[var(--background)] overflow-hidden border border-[var(--border)]">
            <div
              className="h-full pulse-bar rounded-full transition-all duration-500"
              style={{ width: `${syncPercent}%` }}
            />
            {autoStream && (
              <div className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-[var(--primary)]/35 to-transparent animate-scan" />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs text-[var(--muted-foreground)]">
            <span>
              Last Saved Block:{" "}
              <strong className="font-mono text-[var(--foreground)]">
                {checkpoint?.lastProcessedBlock
                  ? `#${formatNumber(checkpoint.lastProcessedBlock)}`
                  : "—"}
              </strong>
            </span>
            <span className="sm:text-center">
              Next to Index:{" "}
              <strong className="font-mono text-[var(--foreground)]">
                {checkpoint?.nextBlockToIndex
                  ? `#${formatNumber(checkpoint.nextBlockToIndex)}`
                  : "—"}
              </strong>
            </span>
            <span className="sm:text-right">
              Live {chainName} Tip:{" "}
              <strong className="font-mono text-[var(--foreground)]">
                {checkpoint?.latestBlock
                  ? `#${formatNumber(checkpoint.latestBlock)}`
                  : "—"}
              </strong>
            </span>
          </div>
        </div>

        {/* Visual Block-Chain Node Strip (Edge-to-Edge Balanced) */}
        {chainPreview.length > 0 && (
          <div className="pt-2 space-y-2.5">
            <p className="text-xs text-[var(--muted-foreground)] font-medium">
              Live Block Chain Stream (each verified batch links to the previous
              one):
            </p>
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2">
              {chainPreview.map((block, index) => {
                const capacity = calcBlockCapacity(
                  block.gasUsed,
                  block.gasLimit,
                );
                return (
                  <div
                    key={block.id}
                    className="flex items-center gap-2 flex-1 min-w-0"
                  >
                    <Link
                      href={`/blocks/${block.blockNumber}`}
                      className={`w-full p-3 rounded-xl bg-[var(--background)] border text-left transition-all space-y-1.5 ${
                        index === 0
                          ? "border-[var(--primary)] shadow-[0_0_20px_-10px_var(--primary)]"
                          : "border-[var(--border)] hover:border-[var(--primary)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--link)]">
                          #{formatNumber(block.blockNumber)}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md border border-[var(--border)] bg-[var(--card)] text-xs font-medium ${
                            index === 0
                              ? "text-[var(--success)]"
                              : "text-[var(--muted-foreground)]"
                          }`}
                        >
                          {index === 0 ? "NEW" : "OK"}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-[var(--muted-foreground)] truncate">
                        {truncateHex(block.blockHash)}
                      </p>
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
                        <span className="truncate">
                          {formatRelativeTime(block.blockTimestamp)}
                        </span>
                        <span className="font-mono shrink-0">{capacity}%</span>
                      </div>
                    </Link>
                    {index < chainPreview.length - 1 && (
                      <ArrowRight className="hidden lg:block w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Multi-Chain Sync Overview (shown when multiple networks are configured) */}
      {chains.length > 1 && allCheckpoints.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">
              Active Networks ({allCheckpoints.length})
            </h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              Click any network card to switch explorer data
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allCheckpoints.map((cp) => {
              const behind =
                cp.blocksBehind !== null ? Number(cp.blocksBehind) : null;
              const isSelected = cp.chainId === selectedChainId;
              const meta = chains.find((c) => c.chainId === cp.chainId);

              return (
                <button
                  key={cp.chainId}
                  type="button"
                  onClick={() => setSelectedChainId(cp.chainId)}
                  className={`p-4 rounded-2xl glass-card border text-left transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? "border-[var(--primary)] glow-border"
                      : "border-[var(--border)] hover:border-[var(--primary)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">
                      {cp.chainName ?? meta?.name ?? `Chain ${cp.chainId}`}
                    </span>
                    <StatusBadge
                      tone={
                        behind === 0
                          ? "success"
                          : behind !== null
                            ? "warning"
                            : "info"
                      }
                    >
                      {behind === 0
                        ? "Synced"
                        : behind !== null
                          ? `${formatNumber(behind)} behind`
                          : "Starting"}
                    </StatusBadge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] font-mono">
                    <span>
                      Saved:{" "}
                      {cp.lastProcessedBlock
                        ? `#${formatNumber(cp.lastProcessedBlock)}`
                        : "—"}
                    </span>
                    <span>Tip: #{formatNumber(cp.latestBlock)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 4 Telemetry KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl glass-card border border-[var(--border)] hover:border-[var(--primary)] transition-colors space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span>Latest Saved Block</span>
            <span className="font-mono text-[var(--success)]">DB</span>
          </div>
          <p className="text-xl font-bold font-mono tabular-nums">
            {checkpoint?.lastProcessedBlock
              ? `#${formatNumber(checkpoint.lastProcessedBlock)}`
              : "—"}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Safely stored in PostgreSQL
          </p>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-[var(--border)] hover:border-[var(--primary)] transition-colors space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span>Live Ethereum Tip</span>
            <span className="font-mono">RPC</span>
          </div>
          <p className="text-xl font-bold font-mono tabular-nums">
            {checkpoint?.latestBlock
              ? `#${formatNumber(checkpoint.latestBlock)}`
              : "—"}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Latest block on the network
          </p>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-[var(--border)] hover:border-[var(--primary)] transition-colors space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span>Sync Backlog</span>
            <span
              className={`font-mono ${
                isSynced ? "text-[var(--success)]" : "text-[var(--warning)]"
              }`}
            >
              {isSynced ? "0%" : "LAG"}
            </span>
          </div>
          <p className="text-xl font-bold font-mono tabular-nums">
            {blocksBehindNum !== null
              ? `${formatNumber(blocksBehindNum)} Blocks`
              : "—"}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {isSynced ? "Fully caught up with head" : "Worker queue processing"}
          </p>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-[var(--border)] hover:border-[var(--primary)] transition-colors space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
            <span>System &amp; Safety</span>
            <ShieldCheck className="w-4 h-4 text-[var(--success)]" />
          </div>
          <p className="text-xl font-bold">
            {healthQuery.data
              ? allHealthy
                ? "Protected"
                : "Degraded"
              : "Checking"}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Reorg guard · DB &amp; Queue health
          </p>
        </div>
      </section>

      {/* Recent Verified Batches Table */}
      <section className="rounded-2xl glass-card border border-[var(--border)] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Recent Verified Batches</h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              Click any block number to inspect all transfers and app event
              receipts inside it
            </p>
          </div>
          <Link
            href="/blocks"
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium text-[var(--link)] hover:border-[var(--primary)] transition-colors"
          >
            Inspect All Blocks →
          </Link>
        </div>

        {blocksQuery.isLoading ? (
          <SkeletonRows rows={6} />
        ) : blocks.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No blocks indexed yet"
              description="Once the NestJS indexer worker saves its first canonical block, it will appear here automatically."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] bg-[var(--background)]">
                  <th className="py-2.5 px-4 font-medium">Block #</th>
                  <th className="py-2.5 px-4 font-medium">Recorded</th>
                  <th className="py-2.5 px-4 font-medium">
                    Digital Fingerprint
                  </th>
                  <th className="py-2.5 px-4 font-medium">Capacity Load</th>
                  <th className="py-2.5 px-4 font-medium text-right">
                    Integrity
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
                      <td className="py-3 px-4 font-mono">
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
                      <td className="py-3 px-4 font-mono">
                        <span className="inline-flex items-center gap-1.5">
                          <span>{truncateHex(block.blockHash)}</span>
                          <CopyButton value={block.blockHash} />
                        </span>
                      </td>
                      <td className="py-3 px-4">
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
        )}
      </section>
    </div>
  );
}
