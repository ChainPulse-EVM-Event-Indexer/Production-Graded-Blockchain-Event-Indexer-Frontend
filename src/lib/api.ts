import type {
  BlocksQuery,
  BlockWithDetailsResponse,
  CheckpointStatus,
  ConfiguredChainInfo,
  HealthStatus,
  LogsQuery,
  PaginatedResponse,
  SerializedBlock,
  SerializedEventLog,
  SerializedTransaction,
  TransactionDetailResponse,
  TransactionsQuery,
} from "@/types/indexer";

/** Base URL for all backend REST calls, stripped of any trailing slashes. */
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api/v1"
).replace(/\/+$/, "");

/**
 * Represents a non-2xx HTTP error returned by the indexer backend.
 * Stores the HTTP status code alongside a readable message so UI components
 * can distinguish 404 (not found) from 400 (bad filter) or 5xx (server down).
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * Converts a filter/pagination object into a URL query string (e.g. "?limit=10&offset=0").
 * Skips undefined, null, and empty/whitespace strings so blank UI inputs never trigger
 * NestJS DTO regex validation errors (400 Bad Request).
 */
function buildQuery(query: object = {}): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;

    const trimmed = String(value).trim();
    if (trimmed === "") continue;

    params.set(key, trimmed);
  }

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

/**
 * Extracts a human-readable error message from a failed NestJS response.
 * NestJS ValidationPipe returns `message` as a string array, whereas standard
 * HTTP exceptions return a single string.
 */
async function parseErrorMessage(res: Response): Promise<string> {
  const fallback = `Request failed with status ${res.status}`;

  try {
    const body = (await res.json()) as { message?: string | string[] };
    if (Array.isArray(body?.message) && body.message.length > 0) {
      return body.message.join(", ");
    }
    if (typeof body?.message === "string" && body.message.trim() !== "") {
      return body.message;
    }
  } catch {
    // Ignore non-JSON error bodies (e.g. proxy HTML pages) and fall back to status text.
  }

  return fallback;
}

/**
 * Core typed GET wrapper around native `fetch`.
 * Always disables caching (`no-store`) for live blockchain data and forwards
 * React Query's `AbortSignal` so stale in-flight requests cancel cleanly.
 */
async function apiFetch<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!res.ok) {
    const message = await parseErrorMessage(res);
    throw new ApiError(res.status, message);
  }

  return (await res.json()) as T;
}

/**
 * Fetches PostgreSQL and Redis connectivity status (`GET /api/v1/health`).
 */
export function getHealth(signal?: AbortSignal): Promise<HealthStatus> {
  return apiFetch<HealthStatus>("/health", signal);
}

/**
 * Fetches all active configured EVM chains from the backend
 * (`GET /api/v1/blockchain/chains`).
 */
export function getConfiguredChains(
  signal?: AbortSignal,
): Promise<ConfiguredChainInfo[]> {
  return apiFetch<ConfiguredChainInfo[]>("/blockchain/chains", signal);
}

/**
 * Fetches current indexer sync progress for a chain: last saved block, live chain tip,
 * and how many blocks behind the indexer is (`GET /api/v1/blockchain/checkpoint`).
 */
export function getCheckpoint(
  chainId?: string,
  signal?: AbortSignal,
): Promise<CheckpointStatus> {
  return apiFetch<CheckpointStatus>(
    `/blockchain/checkpoint${buildQuery({ chainId })}`,
    signal,
  );
}

/**
 * Fetches indexer sync progress across all active configured chains
 * (`GET /api/v1/blockchain/checkpoints`).
 */
export function getAllCheckpoints(
  signal?: AbortSignal,
): Promise<CheckpointStatus[]> {
  return apiFetch<CheckpointStatus[]>("/blockchain/checkpoints", signal);
}

/**
 * Fetches a list of canonical blocks sorted newest-first (`GET /api/v1/blocks`).
 * Note: Returns a plain array (not a PaginatedResponse wrapper).
 */
export function getBlocks(
  query?: BlocksQuery,
  signal?: AbortSignal,
): Promise<SerializedBlock[]> {
  return apiFetch<SerializedBlock[]>(`/blocks${buildQuery(query)}`, signal);
}

/**
 * Fetches a single canonical block along with all of its transactions and
 * emitted event logs (`GET /api/v1/blocks/:blockNumber`).
 */
export function getBlockByNumber(
  blockNumber: string,
  chainId?: string,
  signal?: AbortSignal,
): Promise<BlockWithDetailsResponse> {
  return apiFetch<BlockWithDetailsResponse>(
    `/blocks/${encodeURIComponent(blockNumber)}${buildQuery({ chainId })}`,
    signal,
  );
}

/**
 * Fetches paginated canonical transactions with optional `from`, `to`, `address`,
 * and `blockNumber` filters (`GET /api/v1/transactions`).
 */
export function getTransactions(
  query?: TransactionsQuery,
  signal?: AbortSignal,
): Promise<PaginatedResponse<SerializedTransaction>> {
  return apiFetch<PaginatedResponse<SerializedTransaction>>(
    `/transactions${buildQuery(query)}`,
    signal,
  );
}

/**
 * Fetches a single transaction with its parent block metadata and emitted
 * event logs (`GET /api/v1/transactions/:hash`).
 */
export function getTransactionByHash(
  hash: string,
  chainId?: string,
  signal?: AbortSignal,
): Promise<TransactionDetailResponse> {
  return apiFetch<TransactionDetailResponse>(
    `/transactions/${encodeURIComponent(hash)}${buildQuery({ chainId })}`,
    signal,
  );
}

/**
 * Fetches paginated smart contract event logs with optional contract `address`,
 * `topic0`, `blockNumber`, and `transactionHash` filters (`GET /api/v1/logs`).
 */
export function getLogs(
  query?: LogsQuery,
  signal?: AbortSignal,
): Promise<PaginatedResponse<SerializedEventLog>> {
  return apiFetch<PaginatedResponse<SerializedEventLog>>(
    `/logs${buildQuery(query)}`,
    signal,
  );
}
