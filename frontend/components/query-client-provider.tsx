"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

type clientProviderProp = {
  children: React.ReactNode;
};
const queryClient = new QueryClient();

const ClientProvider = ({ children }: clientProviderProp) => {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default ClientProvider;
