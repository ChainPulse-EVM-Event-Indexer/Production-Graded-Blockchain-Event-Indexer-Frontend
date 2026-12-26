"use client";

import { RotateCcw, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { useSelectedChain } from "@/components/chain-provider";
import { EventReceiptCard } from "@/components/event-receipt-card";
import {
  EmptyState,
  ErrorBanner,
  SkeletonCards,
} from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { DEFAULT_POLL_INTERVAL_MS, useLogs } from "@/hooks/useIndexer";

const PAGE_LIMIT = 10;

function LogsExplorerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const addressParam = searchParams.get("address") ?? "";
  const topic0Param = searchParams.get("topic0") ?? "";
  const blockNumberParam = searchParams.get("blockNumber") ?? "";
  const txHashParam = searchParams.get("transactionHash") ?? "";
  const offset = Math.max(0, Number(searchParams.get("offset") ?? "0") || 0);

  const [address, setAddress] = useState(addressParam);
  const [topic0, setTopic0] = useState(topic0Param);
  const [blockNumber, setBlockNumber] = useState(blockNumberParam);
  const [transactionHash, setTransactionHash] = useState(txHashParam);
  const { selectedChainId } = useSelectedChain();

  const logsQuery = useLogs(
    {
      offset,
      limit: PAGE_LIMIT,
      chainId: selectedChainId,
      address: addressParam || undefined,
      topic0: topic0Param || undefined,
      blockNumber: blockNumberParam || undefined,
      transactionHash: txHashParam || undefined,
    },
    offset === 0 ? DEFAULT_POLL_INTERVAL_MS : false,
  );

  const pushFilters = (next: {
    address?: string;
    topic0?: string;
    blockNumber?: string;
    transactionHash?: string;
    offset?: number;
  }) => {
    const params = new URLSearchParams();
    if (next.address?.trim()) params.set("address", next.address.trim());
    if (next.topic0?.trim()) params.set("topic0", next.topic0.trim());
    if (next.blockNumber?.trim()) {
      params.set("blockNumber", next.blockNumber.trim());
    }
    if (next.transactionHash?.trim()) {
      params.set("transactionHash", next.transactionHash.trim());
    }
    if (next.offset && next.offset > 0) {
      params.set("offset", String(next.offset));
    }

    const qs = params.toString();
    router.push(qs ? `/logs?${qs}` : "/logs");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    pushFilters({
      address,
      topic0,
      blockNumber,
      transactionHash,
      offset: 0,
    });
  };

  const handleReset = () => {
    setAddress("");
    setTopic0("");
    setBlockNumber("");
    setTransactionHash("");
    router.push("/logs");
  };

  const logs = logsQuery.data?.data ?? [];
  const total = logsQuery.data?.pagination.total ?? 0;

  return (
    <div className="space-y-5">
      {/* Filter Card */}
      <section className="p-5 rounded-2xl glass-card glow-border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold">
              Event Radar — Activity Receipts
            </h1>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              Smart contracts emit receipts whenever tokens move or app states
              change. Filter by app address, event ID, block, or transaction.
            </p>
          </div>
          <StatusBadge tone="info">Case-Insensitive Hex</StatusBadge>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Contract Address (0x...)"
              className="px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <input
              type="text"
              value={topic0}
              onChange={(e) => setTopic0(e.target.value)}
              placeholder="Event Signature / Topic0 (0x...)"
              className="px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <input
              type="text"
              value={blockNumber}
              onChange={(e) => setBlockNumber(e.target.value)}
              placeholder="Block # (e.g. 22014892)"
              className="px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <input
              type="text"
              value={transactionHash}
              onChange={(e) => setTransactionHash(e.target.value)}
              placeholder="Transaction Hash (0x...)"
              className="px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Apply Filters</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </form>
      </section>

      {logsQuery.isError && (
        <ErrorBanner
          message={logsQuery.error.message}
          onRetry={() => void logsQuery.refetch()}
        />
      )}

      {logsQuery.isLoading ? (
        <SkeletonCards count={3} />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No matching event logs found"
          description="Try clearing your filters or searching with a valid 42-character contract address or 66-character topic0 signature."
          actionLabel="Reset Filters"
          onAction={handleReset}
        />
      ) : (
        <div className="space-y-4">
          {logs.map((log) => (
            <EventReceiptCard key={log.id} log={log} />
          ))}

          <div className="rounded-2xl glass-card border border-[var(--border)] overflow-hidden">
            <Pagination
              offset={offset}
              limit={PAGE_LIMIT}
              total={total}
              isFetching={logsQuery.isFetching}
              onPageChange={(nextOffset) =>
                pushFilters({
                  address: addressParam,
                  topic0: topic0Param,
                  blockNumber: blockNumberParam,
                  transactionHash: txHashParam,
                  offset: nextOffset,
                })
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function LogsPage() {
  return (
    <Suspense fallback={<SkeletonCards count={3} />}>
      <LogsExplorerContent />
    </Suspense>
  );
}
