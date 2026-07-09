"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { LoadingState, PageHeader } from "@/components/ui/PageElements";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { OrderStatus } from "@/domain/types";
import { formatDateTime } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAuditEvents } from "@/store/slices/auditSlice";
import { fetchOrderStats, fetchOrders } from "@/store/slices/ordersSlice";

const statusOrder: OrderStatus[] = [
  OrderStatus.CRIADA,
  OrderStatus.PLANEJADA,
  OrderStatus.AGENDADA,
  OrderStatus.EM_TRANSPORTE,
  OrderStatus.ENTREGUE,
];

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const stats = useAppSelector((state) => state.orders.stats);
  const recentOrders = useAppSelector((state) => state.orders.items.slice(0, 5));
  const auditEvents = useAppSelector((state) => state.audit.events.slice(0, 5));
  const customers = useAppSelector((state) => state.customers.items);
  const loading = useAppSelector((state) => state.orders.loading);

  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchOrderStats());
    dispatch(fetchAuditEvents());
  }, [dispatch]);

  return (
    <div>
      <PageHeader
        title="Painel Operacional"
        description="Visão geral do ciclo de vida das Ordens de Venda"
        action={
          <Link href="/ordens/nova">
            <Button>Nova Ordem de Venda</Button>
          </Link>
        }
      />

      {loading && !stats ? (
        <LoadingState />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {statusOrder.map((status) => (
            <Card key={status} className="p-0">
              <div className="p-5">
                <StatusBadge status={status} />
                <p className="mt-3 text-3xl font-bold">{stats?.[status] ?? 0}</p>
                <p className="text-xs text-muted">ordens neste status</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Ordens recentes">
          {recentOrders.length === 0 ? (
            <p className="text-sm text-muted">Nenhuma ordem cadastrada.</p>
          ) : (
            <ul className="space-y-3">
              {recentOrders.map((order) => {
                const customer = customers.find((c) => c.id === order.customerId);
                return (
                  <li
                    key={order.id}
                    className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
                  >
                    <div>
                      <Link href={`/ordens/${order.id}`} className="font-medium text-primary hover:underline">
                        {order.code}
                      </Link>
                      <p className="text-xs text-muted">{customer?.name ?? "Cliente"}</p>
                    </div>
                    <StatusBadge status={order.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Eventos recentes de auditoria">
          {auditEvents.length === 0 ? (
            <p className="text-sm text-muted">Nenhum evento registrado.</p>
          ) : (
            <ul className="space-y-3">
              {auditEvents.map((event) => (
                <li key={event.id} className="rounded-lg border border-border px-4 py-3 text-sm">
                  <p className="font-medium">{event.actionType.replaceAll("_", " ")}</p>
                  <p className="text-xs text-muted">{formatDateTime(event.timestamp)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
