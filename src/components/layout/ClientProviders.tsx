"use client";

import StoreProvider from "@/store/provider";
import { AppInitializer } from "./AppInitializer";
import { AppShell } from "./AppShell";

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <AppInitializer>
        <AppShell>{children}</AppShell>
      </AppInitializer>
    </StoreProvider>
  );
}
