import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Alert({
  children,
  variant = "info",
  onClose,
}: {
  children: ReactNode;
  variant?: "info" | "success" | "error";
  onClose?: () => void;
}) {
  const styles = {
    info: "border-blue-200 bg-blue-50 text-blue-900",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-red-200 bg-red-50 text-red-900",
  };

  return (
    <div className={cn("rounded-lg border px-4 py-3 text-sm", styles[variant])}>
      <div className="flex items-start justify-between gap-3">
        <div>{children}</div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium opacity-70 hover:opacity-100"
          >
            Fechar
          </button>
        )}
      </div>
    </div>
  );
}
