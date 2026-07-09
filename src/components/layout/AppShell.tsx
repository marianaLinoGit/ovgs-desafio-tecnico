"use client";

import { Sidebar } from "./Sidebar";
import { GlobalMessage } from "./GlobalMessage";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:pl-72">
        <div className="mx-auto max-w-7xl px-4 py-6 pt-16 lg:px-8 lg:py-8">
          <GlobalMessage />
          {children}
        </div>
      </main>
    </div>
  );
}
