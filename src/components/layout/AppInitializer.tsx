"use client";

import { useEffect, useState } from "react";
import { LoadingState } from "@/components/ui/PageElements";
import { seedDatabaseIfNeeded } from "@/lib/db/seed";
import { startMockServer } from "@/mocks/browser";

export function AppInitializer({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function bootstrap() {
      try {
        await seedDatabaseIfNeeded();
        await startMockServer();
        setReady(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao inicializar");
      }
    }

    bootstrap();
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-900">
          <h2 className="font-semibold">Falha na inicialização</h2>
          <p className="mt-2 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingState label="Inicializando sistema..." />
      </div>
    );
  }

  return <>{children}</>;
}
