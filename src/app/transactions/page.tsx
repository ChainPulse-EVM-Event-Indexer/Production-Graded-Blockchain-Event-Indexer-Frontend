"use client";

import { RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { useSelectedChain } from "@/components/chain-provider";
import { CopyButton } from "@/components/ui/copy-button";
import {
  EmptyState,
  ErrorBanner,
  SkeletonRows,
} from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import {
  DEFAULT_POLL_INTERVAL_MS,
  useTransactions,
} from "@/hooks/useIndexer";
import { formatEth, truncateHex } from "@/lib/format";

const PAGE_LIMIT = 15;

function TransactionsExplorerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const fromParam = searchParams.get("from") ?? "";
  const toParam = searchParams.get("to") ?? "";
  const addressParam = searchParams.get("address") ?? "";
  const blockNumberParam = searchParams.get("blockNumber") ?? "";
  const offset = Math.max(0, Number(searchParams.get("offset") ?? "0") || 0);

  const [from, setFrom] = useState(fromParam);
  const [to, setTo] = useState(toParam);
  const [address, setAddress] = useState(addressParam);
  const [blockNumber, setBlockNumber] = useState(blockNumberParam);
  const { selectedChainId, nativeSymbol } = useSelectedChain();

  const txQuery = useTransactions(
    {
      offset,
      limit: PAGE_LIMIT,
      chainId: selectedChainId,
      from: fromParam || undefined,
      to: toParam || undefined,
      address: addressParam || undefined,
      blockNumber: blockNumberParam || undefined,
    },
    offset === 0 ? DEFAULT_POLL_INTERVAL_MS : false,
  );

  const pushFilters = (next: {
    from?: string;
    to?: string;
    address?: string;
    blockNumber?: string;
    offset?: number;
  }) => {
    const params = new URLSearchParams();
    if (next.from?.trim()) params.set("from", next.from.trim());
    if (next.to?.trim()) params.set("to", next.to.trim());
    if (next.address?.trim()) params.set("address", next.address.trim());
    if (next.blockNumber?.trim()) {
      params.set("blockNumber", next.blockNumber.trim());
    }
    if (next.offset && next.offset > 0) {
      params.set("offset", String(next.offset));
    }

    const qs = params.toString();
    router.push(qs ? `/transactions?${qs}` : "/transactions");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    pushFilters({ from, to, address, blockNumber, offset: 0 });
  };

  const handleReset = () => {
    setFrom("");
    setTo("");
    setAddress("");
    setBlockNumber("");
    router.push("/transactions");
  };

  const transactions = txQuery.data?.data ?? [];
  const total = txQuery.data?.pagination.total ?? 0;

  return (
    <div className="space-y-5">
      {/* Filter Card */}
      <section className="p-5 rounded-2xl glass-card glow-border space-y-4">
        <div>
          <h1 className="text-base font-bold">
            Transfers &amp; Smart Contract Calls
          </h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Every wallet-to-wallet ETH transfer and app interaction recorded by
            the indexer. Filter by sender, receiver, or any involved address.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="Sender Wallet / From (0x...)"
              className="px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Receiver / To (0x...)"
              className="px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Any Address Involved (0x...)"
              className="px-3 py-2 text-xs rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <input
              type="text"
              value={blockNumber}
              onChange={(e) => setBlockNumber(e.target.value)}
              placeholder="Block # (e.g. 22014892)"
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

      {txQuery.isError && (
        <ErrorBanner
          message={txQuery.error.message}
          onRetry={() => void txQuery.refetch()}
        />
      )}

      {/* Table Card */}
      <section className="rounded-2xl glass-card border border-[var(--border)] overflow-hidden">
        {txQuery.isLoading ? (
          <SkeletonRows rows={8} />
        ) : transactions.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No transactions found"
              description="Try resetting filters or entering a valid 42-character wallet/contract address."
              actionLabel="Reset Filters"
              onAction={handleReset}
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] bg-[var(--background)]">
                    <th className="py-2.5 px-4 font-medium">Action Type</th>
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
                  {transactions.map((tx) => {
                    const isContractCreation = !tx.to;
                    const isContractCall =
                      tx.input && tx.input !== "0x" && tx.input.length > 2;
                    const actionLabel = isContractCreation
                      ? "New App Deployed"
                      : isContractCall
                        ? "App Interaction"
                        : "ETH Transfer";

                    return (
                      <tr
                        key={tx.id}
                        className="hover:bg-[var(--background)] transition-colors"
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium">
                            {actionLabel}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/transactions/${tx.transactionHash}`}
                              className="text-[var(--link)] font-semibold hover:underline"
                            >
                              {truncateHex(tx.transactionHash)}
                            </Link>
                            <CopyButton value={tx.transactionHash} />
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono whitespace-nowrap">
                          <span className="text-[var(--foreground)]">
                            {truncateHex(tx.from)}
                          </span>
                          <span className="mx-1.5 text-[var(--muted-foreground)]">
                            →
                          </span>
                          <span className="text-[var(--foreground)]">
                            {tx.to ? truncateHex(tx.to) : "Contract Creation"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold whitespace-nowrap">
                          {formatEth(tx.value, nativeSymbol)}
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
              total={total}
              isFetching={txQuery.isFetching}
              onPageChange={(nextOffset) =>
                pushFilters({
                  from: fromParam,
                  to: toParam,
                  address: addressParam,
                  blockNumber: blockNumberParam,
                  offset: nextOffset,
                })
              }
            />
          </>
        )}
      </section>
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<SkeletonRows rows={8} />}>
      <TransactionsExplorerContent />
    </Suspense>
  );
}
