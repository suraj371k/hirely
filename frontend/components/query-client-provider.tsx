"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

type clientProviderProp = {
  children: React.ReactNode;
};
// staleTime keeps refetch-on-focus/remount from re-firing every query within
// 30s (which easily blows past backend throttles on data-heavy pages).
// Mutations still invalidate explicitly where freshness matters.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
    },
  },
});

const ClientProvider = ({ children }: clientProviderProp) => {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default ClientProvider;
