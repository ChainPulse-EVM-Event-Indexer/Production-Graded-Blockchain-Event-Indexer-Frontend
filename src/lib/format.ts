import { formatDistanceToNow } from "date-fns";
import { formatEther, formatGwei } from "viem";

export const truncateHex = (
  value: string,
  start: number = 6,
  end: number = 4,
) => {
  return value.length <= start + end
    ? value
    : `${value.slice(0, start)}...${value.slice(-end)}`;
};

export const formatNumber = (value: string | number): string => {
  try {
    if (typeof value === "string" && !value.trim()) return "-";
    return new Intl.NumberFormat("en-US").format(BigInt(value));
  } catch {
    return "-";
  }
};

export const formatEth = (weiValue: string, symbol: string = "ETH"): string => {
  try {
    const eth = Number(formatEther(BigInt(weiValue)));
    if (eth === 0) return `0 ${symbol}`;
    if (eth > 0 && eth < 0.0001) return `< 0.0001 ${symbol}`;
    return `${eth.toFixed(4)} ${symbol}`;
  } catch {
    return `0 ${symbol}`;
  }
};

export const formatGweiValue = (weiValue: string | null): string => {
  if (!weiValue || !weiValue.trim()) return "-";
  try {
    const value = Number(formatGwei(BigInt(weiValue)));
    if (value === 0) return "0 GWEI";
    if (value > 0 && value < 0.0001) return "< 0.0001 GWEI";
    return `${value.toFixed(4)} GWEI`;
  } catch {
    return "-";
  }
};

export const formatRelativeTime = (unixSeconds: string): string => {
  if (!unixSeconds || !unixSeconds.trim()) return "-";

  const seconds = Number(unixSeconds);
  if (!Number.isFinite(seconds)) return "-";

  try {
    const ms = seconds * 1000;
    return formatDistanceToNow(new Date(ms), { addSuffix: true });
  } catch {
    return "-";
  }
};

export const calcBlockCapacity = (
  gasUsed: string | null,
  gasLimit: string | null,
): number => {
  if (!gasLimit || !gasUsed || gasLimit === "0") return 0;

  const used = Number(gasUsed);
  const limit = Number(gasLimit);
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0) {
    return 0;
  }

  return Math.min(100, Math.max(0, Number(((used / limit) * 100).toFixed(1))));
};

const KNOWN_EVENT_NAMES: Record<string, string> = {
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef":
    "Token Transfer (ERC-20 / 721)",
  "0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925":
    "Token Approval",
  "0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62":
    "NFT Batch/Single Transfer (ERC-1155)",
};

/**
 * Maps common EVM event signature hashes (topic0) to layman-friendly labels.
 * Falls back to "Smart Contract Event" when the signature is unknown or anonymous.
 */
export const getKnownEventName = (topic0: string | null): string => {
  if (!topic0) return "Smart Contract Event";
  return KNOWN_EVENT_NAMES[topic0.toLowerCase()] ?? "Smart Contract Event";
};
