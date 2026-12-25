"use client";

import { ArrowLeft, ChevronDown, Code2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useSelectedChain } from "@/components/chain-provider";
import { EventReceiptCard } from "@/components/event-receipt-card";
import { CopyButton } from "@/components/ui/copy-button";
import {
  EmptyState,
  ErrorBanner,
  SkeletonCards,
} from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { useBlockDetail } from "@/hooks/useIndexer";
import {
  calcBlockCapacity,
  formatEth,
  formatGweiValue,
  formatNumber,
  formatRelativeTime,
  truncateHex,
} from "@/lib/format";

function BlockDetailContent() {
  const params = useParams<{ blockNumber: string }>();
  const blockNumber = params.blockNumber ?? "";
  const [activeTab, setActiveTab] = useState<"transactions" | "logs">(
    "transactions",
  );
  const { selectedChainId, nativeSymbol } = useSelectedChain();

  const detailQuery = useBlockDetail(blockNumber, selectedChainId);
  const data = detailQuery.data;
  const capacity = data
    ? calcBlockCapacity(data.block.gasUsed, data.block.gasLimit)
    : 0;

  const prevBlock =
    data && BigInt(data.block.blockNumber) > BigInt(0)
      ? (BigInt(data.block.blockNumber) - BigInt(1)).toString()
      : null;

  return (
    <div className="space-y-5">
      <Link
        href="/blocks"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--link)] hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Block Stream</span>
      </Link>

      {detailQuery.isError && (
        <ErrorBanner
          message={detailQuery.error.message}
          onRetry={() => void detailQuery.refetch()}
        />
      )}

      {detailQuery.isLoading ? (
        <SkeletonCards count={2} />
      ) : !data ? null : (
        <>
          {/* Block Summary Card */}
          <section className="p-5 rounded-2xl glass-card glow-border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    tone={data.block.isCanonical ? "success" : "warning"}
                  >
                    {data.block.isCanonical ? "Verified" : "Orphaned"}
                  </StatusBadge>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    Recorded {formatRelativeTime(data.block.blockTimestamp)}
                  </span>
                </div>
                <h1 className="text-lg font-bold font-mono mt-1">
                  Block #{formatNumber(data.block.blockNumber)}
                </h1>
              </div>

              {prevBlock && (
                <Link
                  href={`/blocks/${prevBlock}`}
                  className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:border-[var(--primary)]"
                >
                  ← Prev Block #{formatNumber(prevBlock)}
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-[var(--border)]">
              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                <p className="text-[var(--muted-foreground)]">
                  Transfers &amp; Calls
                </p>
                <p className="text-lg font-bold mt-0.5">
                  {data.transactions.length}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                <p className="text-[var(--muted-foreground)]">
                  App Events Emitted
                </p>
                <p className="text-lg font-bold mt-0.5">
                  {data.eventLogs.length}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5">
                <p className="text-[var(--muted-foreground)]">Batch Capacity</p>
                <p className="text-lg font-bold">{capacity}% Full</p>
                <div className="w-full h-1.5 rounded-full bg-[var(--card)] border border-[var(--border)] overflow-hidden">
                  <div
                    className="h-full pulse-bar"
                    style={{ width: `${capacity}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Expandable Technical Block Metadata */}
            <details className="text-xs group">
              <summary className="cursor-pointer inline-flex items-center gap-1.5 text-[var(--link)] font-medium select-none">
                <Code2 className="w-3.5 h-3.5" />
                <span>Technical Block Hashes &amp; Gas Telemetry</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
              </summary>

              <div className="mt-2.5 p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5 font-mono text-xs overflow-x-auto">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-sans text-[var(--muted-foreground)]">
                    blockHash:
                  </span>
                  <span>{data.block.blockHash}</span>
                  <CopyButton value={data.block.blockHash} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-sans text-[var(--muted-foreground)]">
                    parentHash:
                  </span>
                  {prevBlock ? (
                    <Link
                      href={`/blocks/${prevBlock}`}
                      className="text-[var(--link)] hover:underline"
                    >
                      {data.block.parentHash}
                    </Link>
                  ) : (
                    <span>{data.block.parentHash}</span>
                  )}
                </div>
                <div>
                  <span className="font-sans text-[var(--muted-foreground)]">
                    gasUsed / gasLimit:{" "}
                  </span>
                  {data.block.gasUsed ? formatNumber(data.block.gasUsed) : "—"}{" "}
                  /{" "}
                  {data.block.gasLimit
                    ? formatNumber(data.block.gasLimit)
                    : "—"}
                </div>
                <div>
                  <span className="font-sans text-[var(--muted-foreground)]">
                    baseFeePerGas:{" "}
                  </span>
                  {formatGweiValue(data.block.baseFeePerGas)}
                </div>
                {data.block.feeRecipient && (
                  <div>
                    <span className="font-sans text-[var(--muted-foreground)]">
                      feeRecipient:{" "}
                    </span>
                    {data.block.feeRecipient}
                  </div>
                )}
              </div>
            </details>
          </section>

          {/* Tab Switcher */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("transactions")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === "transactions"
                  ? "bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-[var(--primary-foreground)] shadow-sm"
                  : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Transfers &amp; Calls ({data.transactions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("logs")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === "logs"
                  ? "bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-[var(--primary-foreground)] shadow-sm"
                  : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              Event Receipts ({data.eventLogs.length})
            </button>
          </div>

          {activeTab === "transactions" ? (
            data.transactions.length === 0 ? (
              <EmptyState
                title="No transactions in this block"
                description="This block was verified with zero transactions."
              />
            ) : (
              <section className="rounded-2xl glass-card border border-[var(--border)] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] bg-[var(--background)]">
                      <th className="py-2.5 px-4 font-medium">Receipt ID</th>
                      <th className="py-2.5 px-4 font-medium">
                        Path (From → To)
                      </th>
                      <th className="py-2.5 px-4 font-medium text-right">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {data.transactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="hover:bg-[var(--background)] transition-colors"
                      >
                        <td className="py-3 px-4 font-mono whitespace-nowrap">
                          <Link
                            href={`/transactions/${tx.transactionHash}`}
                            className="text-[var(--link)] font-semibold hover:underline"
                          >
                            {truncateHex(tx.transactionHash)}
                          </Link>
                        </td>
                        <td className="py-3 px-4 font-mono whitespace-nowrap">
                          {truncateHex(tx.from)}{" "}
                          <span className="text-[var(--muted-foreground)]">
                            →
                          </span>{" "}
                          {tx.to ? truncateHex(tx.to) : "Contract Creation"}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold whitespace-nowrap">
                          {formatEth(tx.value, nativeSymbol)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )
          ) : data.eventLogs.length === 0 ? (
            <EmptyState
              title="No event receipts in this block"
              description="No smart contract event logs were emitted during this block."
            />
          ) : (
            <div className="space-y-3">
              {data.eventLogs.map((log) => (
                <EventReceiptCard key={log.id} log={log} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BlockDetailPage() {
  return (
    <Suspense fallback={<SkeletonCards count={2} />}>
      <BlockDetailContent />
    </Suspense>
  );
}
