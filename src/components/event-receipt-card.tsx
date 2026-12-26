"use client";

import { ChevronDown, Code2, Radio } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/ui/copy-button";
import {
  formatNumber,
  getKnownEventName,
  truncateHex,
} from "@/lib/format";
import type { SerializedEventLog } from "@/types/indexer";

/**
 * Extracts a 20-byte EVM address when a 32-byte indexed topic is zero-padded
 * (the standard Solidity encoding for indexed `address` parameters).
 */
function formatTopicPreview(topic: string | null): {
  display: string;
  copyValue: string;
  isAddressLike: boolean;
} | null {
  if (!topic) return null;

  if (/^0x0{24}[a-fA-F0-9]{40}$/.test(topic)) {
    const addr = `0x${topic.slice(26)}`;
    return {
      display: truncateHex(addr),
      copyValue: addr,
      isAddressLike: true,
    };
  }

  return {
    display: truncateHex(topic, 10, 8),
    copyValue: topic,
    isAddressLike: false,
  };
}

interface EventReceiptCardProps {
  log: SerializedEventLog;
}

/**
 * Layman-friendly Event Log receipt card:
 * Shows a clean 3-step visual flow (Contract -> Topic 1 -> Topic 2) while tucking
 * raw hex topics and payload data inside an expandable Developer Console.
 */
export function EventReceiptCard({ log }: EventReceiptCardProps) {
  const eventName = getKnownEventName(log.topic0);
  const topic1 = formatTopicPreview(log.topic1);
  const topic2 = formatTopicPreview(log.topic2);

  return (
    <article className="p-4 rounded-2xl glass-card border border-[var(--border)] hover:border-[var(--primary)] transition-colors space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-[var(--primary-foreground)]">
            <Radio className="w-3 h-3" />
            <span>{eventName}</span>
          </span>
          <span className="text-xs text-[var(--muted-foreground)]">
            Block{" "}
            <Link
              href={`/blocks/${log.blockNumber}`}
              className="text-[var(--link)] font-mono font-semibold hover:underline"
            >
              #{formatNumber(log.blockNumber)}
            </Link>
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)] font-mono">
          <span>Log #{log.logIndex}</span>
          <span>·</span>
          <Link
            href={`/transactions/${log.transactionHash}`}
            className="text-[var(--link)] hover:underline"
          >
            Tx {truncateHex(log.transactionHash)}
          </Link>
        </div>
      </div>

      {/* 3-Step Visual Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1">
          <p className="text-[var(--muted-foreground)]">1. Smart Contract App</p>
          <div className="flex items-center justify-between gap-2 font-mono">
            <Link
              href={`/logs?address=${log.address}`}
              className="font-semibold text-[var(--link)] hover:underline truncate"
            >
              {truncateHex(log.address)}
            </Link>
            <CopyButton value={log.address} />
          </div>
          <p className="text-[var(--muted-foreground)]">Emitted this receipt</p>
        </div>

        <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1">
          <p className="text-[var(--muted-foreground)]">
            2. Parameter 1 (Topic 1)
          </p>
          {topic1 ? (
            <>
              <div className="flex items-center justify-between gap-2 font-mono">
                <span className="font-semibold truncate">{topic1.display}</span>
                <CopyButton value={topic1.copyValue} />
              </div>
              <p className="text-[var(--muted-foreground)]">
                {topic1.isAddressLike
                  ? "Wallet / Sender address"
                  : "Indexed 32-byte value"}
              </p>
            </>
          ) : (
            <p className="text-[var(--muted-foreground)] pt-1">
              Not included in this event
            </p>
          )}
        </div>

        <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1">
          <p className="text-[var(--muted-foreground)]">
            3. Parameter 2 (Topic 2)
          </p>
          {topic2 ? (
            <>
              <div className="flex items-center justify-between gap-2 font-mono">
                <span className="font-semibold truncate">{topic2.display}</span>
                <CopyButton value={topic2.copyValue} />
              </div>
              <p className="text-[var(--muted-foreground)]">
                {topic2.isAddressLike
                  ? "Wallet / Receiver address"
                  : "Indexed 32-byte value"}
              </p>
            </>
          ) : (
            <p className="text-[var(--muted-foreground)] pt-1">
              Not included in this event
            </p>
          )}
        </div>
      </div>

      {/* Expandable Developer Console */}
      <details className="text-xs group">
        <summary className="cursor-pointer inline-flex items-center gap-1.5 text-[var(--link)] font-medium select-none">
          <Code2 className="w-3.5 h-3.5" />
          <span>Open Developer Console (Raw Topic0–Topic3 &amp; Hex Data)</span>
          <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
        </summary>

        <div className="mt-2.5 p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5 font-mono text-xs overflow-x-auto">
          <div>
            <span className="font-sans text-[var(--muted-foreground)]">
              txHash:{" "}
            </span>
            {log.transactionHash}
          </div>
          <div>
            <span className="font-sans text-[var(--muted-foreground)]">
              contract:{" "}
            </span>
            {log.address}
          </div>
          <div>
            <span className="font-sans text-[var(--muted-foreground)]">
              topic0:{" "}
            </span>
            {log.topic0 ?? "null"}
          </div>
          <div>
            <span className="font-sans text-[var(--muted-foreground)]">
              topic1:{" "}
            </span>
            {log.topic1 ?? "null"}
          </div>
          <div>
            <span className="font-sans text-[var(--muted-foreground)]">
              topic2:{" "}
            </span>
            {log.topic2 ?? "null"}
          </div>
          {log.topic3 && (
            <div>
              <span className="font-sans text-[var(--muted-foreground)]">
                topic3:{" "}
              </span>
              {log.topic3}
            </div>
          )}
          <div className="break-all">
            <span className="font-sans text-[var(--muted-foreground)]">
              data:{" "}
            </span>
            {log.data}
          </div>
        </div>
      </details>
    </article>
  );
}
