"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ConfirmDialog, OrderStatusStepper } from "@/components/orders/OrderWorkflow";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { LoadingState, PageHeader, TableShell, Td, Th } from "@/components/ui/PageElements";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getAvailableNextStatuses } from "@/domain/order-state-machine";
import { ORDER_STATUS_LABELS, OrderStatus } from "@/domain/types";
import {
  formatAuditState,
  getAuditActionLabel,
} from "@/lib/audit-display";
import { formatDate, formatDateTime, formatTime } from "@/lib/utils";
import { useNotify } from "@/hooks/useNotify";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAuditEvents } from "@/store/slices/auditSlice";
import { fetchCustomers } from "@/store/slices/customersSlice";
import {
  fetchOrderById,
  updateOrderStatus,
  updateOrderTransport,
} from "@/store/slices/ordersSlice";
import { fetchTransportTypes } from "@/store/slices/transportTypesSlice";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { notifyError, notifySuccess } = useNotify();

  const order = useAppSelector((state) => state.orders.selected);
  const customers = useAppSelector((state) => state.customers.items);
  const transportTypes = useAppSelector((state) => state.transportTypes.items);
  const auditEvents = useAppSelector((state) => state.audit.events);

  const [nextStatus, setNextStatus] = useState("");
  const [newTransportId, setNewTransportId] = useState("");
  const [updating, setUpdating] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(false);
  const [confirmTransport, setConfirmTransport] = useState(false);

  useEffect(() => {
    if (params.id) {
      dispatch(fetchOrderById(params.id));
      dispatch(fetchAuditEvents(params.id));
      dispatch(fetchCustomers());
      dispatch(fetchTransportTypes());
    }
  }, [dispatch, params.id]);

  const customer = customers.find((c) => c.id === order?.customerId);
  const transport = transportTypes.find((t) => t.id === order?.transportTypeId);

  const allowedNext = useMemo(
    () => (order ? getAvailableNextStatuses(order) : []),
    [order],
  );

  const authorizedTransports = useMemo(() => {
    if (!customer) return [];
    return transportTypes.filter((t) =>
      customer.authorizedTransportTypeIds.includes(t.id),
    );
  }, [customer, transportTypes]);

  async function handleStatusUpdate() {
    if (!order || !nextStatus) return;
    setUpdating(true);
    try {
      await dispatch(
        updateOrderStatus({
          orderId: order.id,
          status: nextStatus as typeof order.status,
        }),
      ).unwrap();
      notifySuccess("Status atualizado com sucesso.");
      setNextStatus("");
      setConfirmStatus(false);
      dispatch(fetchAuditEvents(order.id));
    } catch (error) {
      notifyError(error);
    } finally {
      setUpdating(false);
    }
  }

  async function handleTransportUpdate() {
    if (!order || !newTransportId) return;
    setUpdating(true);
    try {
      await dispatch(
        updateOrderTransport({ orderId: order.id, transportTypeId: newTransportId }),
      ).unwrap();
      notifySuccess("Transporte atualizado com sucesso.");
      setNewTransportId("");
      setConfirmTransport(false);
      dispatch(fetchAuditEvents(order.id));
    } catch (error) {
      notifyError(error);
    } finally {
      setUpdating(false);
    }
  }

  const selectedStatusLabel = nextStatus
    ? ORDER_STATUS_LABELS[nextStatus as keyof typeof ORDER_STATUS_LABELS]
    : "";

  const selectedTransportLabel =
    transportTypes.find((t) => t.id === newTransportId)?.name ?? "";

  if (!order) {
    return <LoadingState label="Carregando ordem..." />;
  }

  return (
    <div>
      <PageHeader
        title={order.code}
        description={`Criada em ${formatDateTime(order.createdAt)}`}
        action={
          <Link href="/ordens">
            <Button variant="secondary">Voltar</Button>
          </Link>
        }
      />

      <Card className="mb-6">
        <OrderStatusStepper current={order.status} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Resumo" className="lg:col-span-2">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase text-muted">Cliente</dt>
              <dd className="font-medium">{customer?.name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-muted">Transporte</dt>
              <dd className="font-medium">{transport?.name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-muted">Status</dt>
              <dd className="mt-1">
                <StatusBadge status={order.status} />
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-muted">Atualizada em</dt>
              <dd className="font-medium">{formatDateTime(order.updatedAt)}</dd>
            </div>
          </dl>

          {order.schedule && (
            <div className="mt-5 rounded-lg border border-border bg-slate-50 p-4 text-sm">
              <p className="font-medium">Agendamento</p>
              <p className="mt-1 text-muted">
                {formatDate(order.schedule.deliveryDate)} · {formatTime(order.schedule.windowStart)} —{" "}
                {formatTime(order.schedule.windowEnd)}
              </p>
              <p className="mt-1">
                {order.schedule.confirmed ? "Confirmado" : "Pendente de confirmação"}
              </p>
            </div>
          )}

          {order.status === "PLANEJADA" && !order.schedule?.confirmed && (
            <p className="mt-4 text-sm text-amber-700">
              Para avançar para Agendada, utilize a Central de Agendamento e confirme a entrega.
            </p>
          )}
        </Card>

        <Card title="Ações">
          {order.status === OrderStatus.ENTREGUE ? (
            <p className="text-sm text-muted">Ordem concluída. Nenhuma transição disponível.</p>
          ) : allowedNext.length > 0 ? (
            <div className="space-y-3">
              <Select
                label="Próximo status"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                placeholder="Selecione"
                options={allowedNext.map((status) => ({
                  value: status,
                  label: ORDER_STATUS_LABELS[status],
                }))}
                data-testid="order-next-status"
              />
              <Button
                className="w-full"
                disabled={!nextStatus || updating}
                onClick={() => setConfirmStatus(true)}
                data-testid="order-advance-status"
              >
                Avançar status
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted">
              Nenhuma transição manual disponível neste momento.
            </p>
          )}

          {authorizedTransports.length > 0 && allowedNext.length > 0 && (
            <div className="mt-6 space-y-3 border-t border-border pt-6">
              <Select
                label="Alterar transporte"
                value={newTransportId}
                onChange={(e) => setNewTransportId(e.target.value)}
                placeholder="Selecione"
                options={authorizedTransports
                  .filter((t) => t.id !== order.transportTypeId)
                  .map((t) => ({ value: t.id, label: t.name }))}
                data-testid="order-transport-select"
              />
              <Button
                className="w-full"
                variant="secondary"
                disabled={!newTransportId || updating}
                onClick={() => setConfirmTransport(true)}
                data-testid="order-update-transport"
              >
                Atualizar transporte
              </Button>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Itens da ordem">
          <TableShell>
            <thead>
              <tr>
                <Th>SKU</Th>
                <Th>Descrição</Th>
                <Th>Qtd.</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {order.items.map((item) => (
                <tr key={item.itemId}>
                  <Td>{item.sku}</Td>
                  <Td>{item.name}</Td>
                  <Td>{item.quantity}</Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </Card>

        <Card title="Auditoria da ordem">
          {auditEvents.length === 0 ? (
            <p className="text-sm text-muted">Sem eventos registrados.</p>
          ) : (
            <ul className="space-y-3">
              {auditEvents.map((event) => (
                <li key={event.id} className="rounded-lg border border-border px-4 py-3 text-sm">
                  <p className="font-medium">{getAuditActionLabel(event)}</p>
                  <p className="text-xs text-muted">{formatDateTime(event.timestamp)}</p>
                  {(event.previousState || event.newState) && (
                    <p className="mt-1 text-xs">
                      {event.previousState && (
                        <span>De: {formatAuditState(event, event.previousState)} </span>
                      )}
                      {event.newState && (
                        <span>→ Para: {formatAuditState(event, event.newState)}</span>
                      )}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmStatus}
        title="Confirmar alteração de status"
        description={`Deseja avançar a ordem ${order.code} para ${selectedStatusLabel}?`}
        loading={updating}
        onConfirm={handleStatusUpdate}
        onCancel={() => setConfirmStatus(false)}
      />

      <ConfirmDialog
        open={confirmTransport}
        title="Confirmar alteração de transporte"
        description={`Deseja alterar o transporte da ordem ${order.code} para ${selectedTransportLabel}?`}
        loading={updating}
        onConfirm={handleTransportUpdate}
        onCancel={() => setConfirmTransport(false)}
      />
    </div>
  );
}
