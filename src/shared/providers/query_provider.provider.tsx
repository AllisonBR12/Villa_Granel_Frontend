'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

function make_query_client() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60,
      },
    },
  });
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [query_client] = useState(make_query_client);
  return (
    <QueryClientProvider client={query_client}>{children}</QueryClientProvider>
  );
}
