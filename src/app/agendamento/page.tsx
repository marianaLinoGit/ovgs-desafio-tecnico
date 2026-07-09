"use client";

import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/orders/OrderWorkflow";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { EmptyState, LoadingState, PageHeader } from "@/components/ui/PageElements";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { scheduleSchema } from "@/domain/validators";
import { formatDate, formatTime } from "@/lib/utils";
import { useNotify } from "@/hooks/useNotify";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCustomers } from "@/store/slices/customersSlice";
import { fetchSchedulableOrders, updateOrderSchedule } from "@/store/slices/ordersSlice";

export default function SchedulingPage() {
  const dispatch = useAppDispatch();
  const { notifyError, notifySuccess } = useNotify();

  const orders = useAppSelector((state) => state.orders.items);
  const customers = useAppSelector((state) => state.customers.items);
  const loading = useAppSelector((state) => state.orders.loading);

  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [windowStart, setWindowStart] = useState("08:00");
  const [windowEnd, setWindowEnd] = useState("12:00");
  const [confirmed, setConfirmed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchSchedulableOrders());
    dispatch(fetchCustomers());
  }, [dispatch]);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  useEffect(() => {
    if (selectedOrder?.schedule) {
      setDeliveryDate(selectedOrder.schedule.deliveryDate);
      setWindowStart(selectedOrder.schedule.windowStart);
      setWindowEnd(selectedOrder.schedule.windowEnd);
      setConfirmed(selectedOrder.schedule.confirmed);
    } else {
      setDeliveryDate("");
      setWindowStart("08:00");
      setWindowEnd("12:00");
      setConfirmed(false);
    }
  }, [selectedOrder]);

  function validateForm() {
    setErrors({});
    const parsed = scheduleSchema.safeParse({
      deliveryDate,
      windowStart,
      windowEnd,
      confirmed,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        fieldErrors[String(issue.path[0])] = issue.message;
      });
      setErrors(fieldErrors);
      return null;
    }

    return parsed.data;
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedOrderId) return;

    const data = validateForm();
    if (!data) return;

    setConfirmOpen(true);
  }

  async function confirmSchedule() {
    if (!selectedOrderId) return;

    const data = validateForm();
    if (!data) {
      setConfirmOpen(false);
      return;
    }

    setSubmitting(true);
    try {
      await dispatch(
        updateOrderSchedule({
          orderId: selectedOrderId,
          ...data,
        }),
      ).unwrap();
      notifySuccess(
        confirmed ? "Agendamento confirmado com sucesso." : "Agendamento salvo com sucesso.",
      );
      setConfirmOpen(false);
      dispatch(fetchSchedulableOrders());
    } catch (error) {
      notifyError(error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Central de Agendamento"
        description="Defina data, janela de atendimento, confirmação e reagendamento"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Ordens elegíveis">
          {loading ? (
            <LoadingState />
          ) : orders.length === 0 ? (
            <EmptyState
              title="Nenhuma ordem elegível"
              description="Somente ordens nos status Planejada ou Agendada aparecem aqui."
            />
          ) : (
            <ul className="space-y-3">
              {orders.map((order) => {
                const customer = customers.find((c) => c.id === order.customerId);
                const active = order.id === selectedOrderId;

                return (
                  <li key={order.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                        active
                          ? "border-primary bg-blue-50"
                          : "border-border hover:bg-slate-50"
                      }`}
                      data-testid={`schedulable-order-${order.code}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium">{order.code}</p>
                          <p className="text-xs text-muted">{customer?.name}</p>
                        </div>
                        <StatusBadge status={order.status} />
                      </div>
                      {order.schedule && (
                        <p className="mt-2 text-xs text-muted">
                          {formatDate(order.schedule.deliveryDate)} ·{" "}
                          {formatTime(order.schedule.windowStart)} —{" "}
                          {formatTime(order.schedule.windowEnd)}
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Agendar entrega">
          {!selectedOrder ? (
            <p className="text-sm text-muted">Selecione uma ordem para agendar ou reagendar.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="schedule-form">
              <p className="text-sm">
                Ordem selecionada: <strong>{selectedOrder.code}</strong>
              </p>

              <Input
                label="Data de entrega"
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                error={errors.deliveryDate}
                data-testid="schedule-date"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Início da janela"
                  type="time"
                  value={windowStart}
                  onChange={(e) => setWindowStart(e.target.value)}
                  error={errors.windowStart}
                  data-testid="schedule-start"
                />
                <Input
                  label="Fim da janela"
                  type="time"
                  value={windowEnd}
                  onChange={(e) => setWindowEnd(e.target.value)}
                  error={errors.windowEnd}
                  data-testid="schedule-end"
                />
              </div>

              <Select
                label="Confirmação"
                value={confirmed ? "true" : "false"}
                onChange={(e) => setConfirmed(e.target.value === "true")}
                options={[
                  { value: "false", label: "Pendente" },
                  { value: "true", label: "Confirmado" },
                ]}
                data-testid="schedule-confirmed"
              />

              <Button type="submit" disabled={submitting} data-testid="schedule-submit">
                {submitting ? "Salvando..." : selectedOrder.schedule ? "Reagendar" : "Agendar"}
              </Button>
            </form>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={confirmed ? "Confirmar agendamento" : "Salvar agendamento"}
        description={
          confirmed
            ? `Confirma o agendamento da ordem ${selectedOrder?.code ?? ""}? O status será atualizado para Agendada.`
            : `Deseja salvar o agendamento da ordem ${selectedOrder?.code ?? ""}?`
        }
        loading={submitting}
        onConfirm={confirmSchedule}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
