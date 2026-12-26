export type HealthStatus = {
  status: "ok" | "error";
  database: "up" | "down";
  redis: "up" | "down";
};

export type ConfiguredChainInfo = {
  chainId: string;
  name: string;
  nativeSymbol: string;
  explorerUrl: string | null;
};

export type CheckpointStatus = {
  chainId: string;
  chainName?: string;
  nextBlockToIndex: string;
  latestBlock: string;
  lastProcessedBlock: string | null;
  lastProcessedBlockHash: string | null;
  blocksBehind: string | null;
};

export type SerializedBlock = {
  id: string;
  chainId: string;
  blockHash: string;
  blockNumber: string;
  parentHash: string;
  blockTimestamp: string;
  createdAt: string;
  updatedAt: string;
  isCanonical: boolean;
  feeRecipient: string | null;
  gasLimit: string | null;
  gasUsed: string | null;
  baseFeePerGas: string | null;
  stateRoot: string | null;
  transactionsRoot: string | null;
  receiptsRoot: string | null;
  logsBloom: string | null;
  extraData: string | null;
};

export type SerializedTransaction = {
  id: string;
  chainId: string;
  blockId: string;
  transactionHash: string;
  from: string;
  value: string;
  nonce: string;
  gas: string;
  input: string;
  createdAt: string;
  updatedAt: string;
  transactionIndex: number;
  to: string | null;
  gasPrice: string | null;
  maxPriorityFeePerGas: string | null;
  maxFeePerGas: string | null;
  transactionType?: number | null;
};

export type SerializedEventLog = {
  id: string;
  chainId: string;
  blockId: string;
  transactionId: string;
  blockNumber: string;
  blockHash: string;
  transactionHash: string;
  address: string;
  data: string;
  createdAt: string;
  updatedAt: string;
  transactionIndex: number;
  logIndex: number;
  topic0: string | null;
  topic1: string | null;
  topic2: string | null;
  topic3: string | null;
  removed:boolean;
};

export interface PaginatedResponse<T> {
  data: T[];
  pagination: { offset: number; limit: number; total: number };
}

export interface BlockWithDetailsResponse {
  block: SerializedBlock;
  transactions: SerializedTransaction[];
  eventLogs: SerializedEventLog[];
}

export interface TransactionDetailResponse {
  transaction: SerializedTransaction;
  blockNumber: string;
  blockHash: string;
  blockTimestamp: string;
  eventLogs: SerializedEventLog[];
}

export type PaginationQuery = {
  offset?: number;
  limit?: number;
  chainId?: string;
};

export interface TransactionsQuery extends PaginationQuery {
  from?: string;
  to?: string;
  address?: string;
  blockNumber?: string;
};

export interface LogsQuery extends PaginationQuery {
  address?: string;
  topic0?: string;
  blockNumber?: string;
  transactionHash?: string;
}

export type BlocksQuery  = PaginationQuery