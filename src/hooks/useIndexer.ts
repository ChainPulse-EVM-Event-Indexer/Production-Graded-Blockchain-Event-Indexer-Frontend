"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getAllCheckpoints,
  getBlockByNumber,
  getBlocks,
  getCheckpoint,
  getConfiguredChains,
  getHealth,
  getLogs,
  getTransactionByHash,
  getTransactions,
} from "@/lib/api";
import type { BlocksQuery, LogsQuery, TransactionsQuery } from "@/types/indexer";

export const DEFAULT_POLL_INTERVAL_MS = 4_000;

/** Polls PostgreSQL and Redis health status (`GET /api/v1/health`). */
export function useHealth(pollInterval: number | false = DEFAULT_POLL_INTERVAL_MS) {
  return useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => getHealth(signal),
    refetchInterval: pollInterval,
    refetchIntervalInBackground: true,
  });
}

/** Fetches active configured EVM networks (`GET /api/v1/blockchain/chains`). */
export function useConfiguredChains() {
  return useQuery({
    queryKey: ["chains"],
    queryFn: ({ signal }) => getConfiguredChains(signal),
    staleTime: 60_000,
  });
}

/** Polls indexer sync checkpoint status for a single chain (`GET /api/v1/blockchain/checkpoint`). */
export function useCheckpoint(
  chainId?: string,
  pollInterval: number | false = DEFAULT_POLL_INTERVAL_MS,
) {
  return useQuery({
    queryKey: ["checkpoint", chainId ?? "default"],
    queryFn: ({ signal }) => getCheckpoint(chainId, signal),
    refetchInterval: pollInterval,
    refetchIntervalInBackground: Boolean(pollInterval),
  });
}

/** Polls indexer sync checkpoint statuses across all configured chains. */
export function useAllCheckpoints(
  pollInterval: number | false = DEFAULT_POLL_INTERVAL_MS,
) {
  return useQuery({
    queryKey: ["checkpoints"],
    queryFn: ({ signal }) => getAllCheckpoints(signal),
    refetchInterval: pollInterval,
    refetchIntervalInBackground: Boolean(pollInterval),
  });
}

/** Fetches canonical blocks newest-first (`GET /api/v1/blocks`). */
export function useBlocks(
  query: BlocksQuery = { limit: 10, offset: 0 },
  pollInterval: number | false = false,
) {
  return useQuery({
    queryKey: ["blocks", query],
    queryFn: ({ signal }) => getBlocks(query, signal),
    placeholderData: keepPreviousData,
    refetchInterval: pollInterval,
    refetchIntervalInBackground: Boolean(pollInterval),
  });
}

/** Fetches a single canonical block with its transactions and event logs. */
export function useBlockDetail(blockNumber: string, chainId?: string) {
  return useQuery({
    queryKey: ["block", blockNumber, chainId],
    queryFn: ({ signal }) => getBlockByNumber(blockNumber, chainId, signal),
    enabled: Boolean(blockNumber),
  });
}

/** Fetches paginated canonical transactions with optional filters. */
export function useTransactions(
  query: TransactionsQuery = {},
  pollInterval: number | false = false,
) {
  return useQuery({
    queryKey: ["transactions", query],
    queryFn: ({ signal }) => getTransactions(query, signal),
    placeholderData: keepPreviousData,
    refetchInterval: pollInterval,
    refetchIntervalInBackground: Boolean(pollInterval),
  });
}

/** Fetches a single transaction with parent block metadata and emitted event logs. */
export function useTransactionDetail(hash: string, chainId?: string) {
  return useQuery({
    queryKey: ["transaction", hash, chainId],
    queryFn: ({ signal }) => getTransactionByHash(hash, chainId, signal),
    enabled: Boolean(hash),
  });
}

/** Fetches paginated smart contract event logs with optional filters. */
export function useLogs(
  query: LogsQuery = {},
  pollInterval: number | false = false,
) {
  return useQuery({
    queryKey: ["logs", query],
    queryFn: ({ signal }) => getLogs(query, signal),
    placeholderData: keepPreviousData,
    refetchInterval: pollInterval,
    refetchIntervalInBackground: Boolean(pollInterval),
  });
}
