"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState, type ReactNode } from "react";
import { ChainProvider } from "@/components/chain-provider";

interface ProvidersProps {
  children: ReactNode;
}

/**
 * Wraps the app in global client providers:
 * - ThemeProvider (next-themes) for flicker-free Light/Dark switching.
 * - QueryClientProvider (TanStack React Query) for caching, deduplication, and polling.
 */
export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 2_000,
            retry: 2,
            refetchOnWindowFocus: true,
          },
        },
      }),
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <ChainProvider>{children}</ChainProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
