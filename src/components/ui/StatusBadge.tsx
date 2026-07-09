import { OrderStatus } from "@/domain/types";
import { cn } from "@/lib/utils";

const statusStyles: Record<OrderStatus, string> = {
  [OrderStatus.CRIADA]: "bg-slate-100 text-slate-700",
  [OrderStatus.PLANEJADA]: "bg-blue-100 text-blue-800",
  [OrderStatus.AGENDADA]: "bg-indigo-100 text-indigo-800",
  [OrderStatus.EM_TRANSPORTE]: "bg-amber-100 text-amber-800",
  [OrderStatus.ENTREGUE]: "bg-emerald-100 text-emerald-800",
};

const statusLabels: Record<OrderStatus, string> = {
  [OrderStatus.CRIADA]: "Criada",
  [OrderStatus.PLANEJADA]: "Planejada",
  [OrderStatus.AGENDADA]: "Agendada",
  [OrderStatus.EM_TRANSPORTE]: "Em transporte",
  [OrderStatus.ENTREGUE]: "Entregue",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
        statusStyles[status],
      )}
    >
      {statusLabels[status]}
    </span>
  );
}
