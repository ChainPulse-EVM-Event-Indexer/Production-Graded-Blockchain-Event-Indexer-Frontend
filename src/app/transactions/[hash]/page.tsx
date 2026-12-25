"use client";

import { ArrowLeft, ChevronDown, Code2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense } from "react";
import { useSelectedChain } from "@/components/chain-provider";
import { EventReceiptCard } from "@/components/event-receipt-card";
import { CopyButton } from "@/components/ui/copy-button";
import {
  EmptyState,
  ErrorBanner,
  SkeletonCards,
} from "@/components/ui/feedback";
import { StatusBadge } from "@/components/ui/status-badge";
import { useTransactionDetail } from "@/hooks/useIndexer";
import {
  formatEth,
  formatGweiValue,
  formatNumber,
  formatRelativeTime,
  truncateHex,
} from "@/lib/format";

function TransactionDetailContent() {
  const params = useParams<{ hash: string }>();
  const hash = params.hash ?? "";
  const { selectedChainId, nativeSymbol } = useSelectedChain();

  const detailQuery = useTransactionDetail(hash, selectedChainId);
  const data = detailQuery.data;

  return (
    <div className="space-y-5">
      <Link
        href="/transactions"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--link)] hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Transfers &amp; Calls</span>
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
          {/* Summary Card */}
          <section className="p-5 rounded-2xl glass-card glow-border space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="success">Confirmed</StatusBadge>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {formatRelativeTime(data.blockTimestamp)}
                  </span>
                </div>
                <h1 className="text-base font-bold break-all">
                  Transaction Receipt
                </h1>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--muted-foreground)]">
                  <span>{truncateHex(data.transaction.transactionHash, 10, 8)}</span>
                  <CopyButton value={data.transaction.transactionHash} />
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs text-[var(--muted-foreground)]">
                  Amount Sent
                </p>
                <p className="text-xl font-bold font-mono">
                  {formatEth(data.transaction.value, nativeSymbol)}
                </p>
              </div>
            </div>

            {/* Plain-English 3-Box Flow */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2 border-t border-[var(--border)]">
              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1">
                <p className="text-[var(--muted-foreground)]">From (Sender)</p>
                <div className="flex items-center justify-between gap-2 font-mono">
                  <Link
                    href={`/transactions?address=${data.transaction.from}`}
                    className="text-[var(--link)] font-semibold hover:underline truncate"
                  >
                    {truncateHex(data.transaction.from)}
                  </Link>
                  <CopyButton value={data.transaction.from} />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1">
                <p className="text-[var(--muted-foreground)]">
                  To (Receiver / App)
                </p>
                {data.transaction.to ? (
                  <div className="flex items-center justify-between gap-2 font-mono">
                    <Link
                      href={`/transactions?address=${data.transaction.to}`}
                      className="text-[var(--link)] font-semibold hover:underline truncate"
                    >
                      {truncateHex(data.transaction.to)}
                    </Link>
                    <CopyButton value={data.transaction.to} />
                  </div>
                ) : (
                  <p className="font-semibold">New Smart Contract Deployed</p>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1">
                <p className="text-[var(--muted-foreground)]">
                  Included in Block
                </p>
                <div className="flex items-center justify-between gap-2 font-mono">
                  <Link
                    href={`/blocks/${data.blockNumber}`}
                    className="text-[var(--link)] font-semibold hover:underline"
                  >
                    #{formatNumber(data.blockNumber)}
                  </Link>
                  <span className="text-[var(--muted-foreground)] font-sans">
                    {data.eventLogs.length} events
                  </span>
                </div>
              </div>
            </div>

            {/* Expandable Gas & Raw Technical Details */}
            <details className="text-xs group">
              <summary className="cursor-pointer inline-flex items-center gap-1.5 text-[var(--link)] font-medium select-none">
                <Code2 className="w-3.5 h-3.5" />
                <span>Technical Fee, Gas &amp; Input Data</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
              </summary>

              <div className="mt-2.5 p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] grid grid-cols-1 md:grid-cols-2 gap-2 font-mono text-xs overflow-x-auto">
                <div>
                  <span className="font-sans text-[var(--muted-foreground)]">
                    nonce:{" "}
                  </span>
                  {data.transaction.nonce}
                </div>
                <div>
                  <span className="font-sans text-[var(--muted-foreground)]">
                    transactionIndex:{" "}
                  </span>
                  {data.transaction.transactionIndex}
                </div>
                <div>
                  <span className="font-sans text-[var(--muted-foreground)]">
                    gasLimit:{" "}
                  </span>
                  {formatNumber(data.transaction.gas)}
                </div>
                <div>
                  <span className="font-sans text-[var(--muted-foreground)]">
                    gasPrice:{" "}
                  </span>
                  {formatGweiValue(data.transaction.gasPrice)}
                </div>
                <div>
                  <span className="font-sans text-[var(--muted-foreground)]">
                    maxFeePerGas:{" "}
                  </span>
                  {formatGweiValue(data.transaction.maxFeePerGas)}
                </div>
                <div>
                  <span className="font-sans text-[var(--muted-foreground)]">
                    maxPriorityFeePerGas:{" "}
                  </span>
                  {formatGweiValue(data.transaction.maxPriorityFeePerGas)}
                </div>
                <div className="md:col-span-2 break-all">
                  <span className="font-sans text-[var(--muted-foreground)]">
                    value (Wei):{" "}
                  </span>
                  {data.transaction.value}
                </div>
                <div className="md:col-span-2 break-all">
                  <span className="font-sans text-[var(--muted-foreground)]">
                    input:{" "}
                  </span>
                  {data.transaction.input}
                </div>
              </div>
            </details>
          </section>

          {/* Emitted Event Logs */}
          <section className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold">
                Emitted Event Receipts ({data.eventLogs.length})
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Digital receipts emitted by smart contracts during this
                transaction
              </p>
            </div>

            {data.eventLogs.length === 0 ? (
              <EmptyState
                title="No event logs emitted"
                description="This transaction did not emit any smart contract events (for example, a plain ETH transfer between two wallets)."
              />
            ) : (
              <div className="space-y-3">
                {data.eventLogs.map((log) => (
                  <EventReceiptCard key={log.id} log={log} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default function TransactionDetailPage() {
  return (
    <Suspense fallback={<SkeletonCards count={2} />}>
      <TransactionDetailContent />
    </Suspense>
  );
}
