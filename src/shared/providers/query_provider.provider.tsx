'use client';

import type { ReactNode } from 'react';
import {
  environmentManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

function make_query_client() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60, // 1 minute
      },
    },
  });
}

let browser_query_client: QueryClient | undefined;

function get_query_client() {
  if (environmentManager.isServer()) {
    return make_query_client();
  }
  if (!browser_query_client) {
    browser_query_client = make_query_client();
  }
  return browser_query_client;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const query_client = get_query_client();
  return (
    <QueryClientProvider client={query_client}>{children}</QueryClientProvider>
  );
}
