"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useConfiguredChains } from "@/hooks/useIndexer";
import type { ConfiguredChainInfo } from "@/types/indexer";

interface ChainContextValue {
  chains: ConfiguredChainInfo[];
  isLoadingChains: boolean;
  selectedChainId: string | undefined;
  activeChain: ConfiguredChainInfo | null;
  nativeSymbol: string;
  setSelectedChainId: (chainId: string) => void;
}

const ChainContext = createContext<ChainContextValue | null>(null);

/**
 * Provides the currently selected EVM network across all explorer pages.
 * Automatically discovers active networks from `GET /api/v1/blockchain/chains`.
 */
export function ChainProvider({ children }: { children: ReactNode }) {
  const chainsQuery = useConfiguredChains();
  const [userChainId, setUserChainId] = useState<string | null>(null);

  const value = useMemo<ChainContextValue>(() => {
    const chains = chainsQuery.data ?? [];
    const activeChain =
      (userChainId
        ? chains.find((chain) => chain.chainId === userChainId)
        : undefined) ??
      chains[0] ??
      null;

    return {
      chains,
      isLoadingChains: chainsQuery.isLoading,
      selectedChainId: activeChain?.chainId,
      activeChain,
      nativeSymbol: activeChain?.nativeSymbol ?? "ETH",
      setSelectedChainId: (chainId: string) => setUserChainId(chainId),
    };
  }, [chainsQuery.data, chainsQuery.isLoading, userChainId]);

  return (
    <ChainContext.Provider value={value}>{children}</ChainContext.Provider>
  );
}

/** Reads the active blockchain network and switcher from `ChainProvider`. */
export function useSelectedChain(): ChainContextValue {
  const ctx = useContext(ChainContext);
  if (!ctx) {
    throw new Error("useSelectedChain must be used within ChainProvider");
  }
  return ctx;
}
