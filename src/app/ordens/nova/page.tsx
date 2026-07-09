"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { PageHeader } from "@/components/ui/PageElements";
import { createOrderSchema } from "@/domain/validators";
import { useNotify } from "@/hooks/useNotify";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCustomers } from "@/store/slices/customersSlice";
import { fetchItems } from "@/store/slices/itemsSlice";
import { createOrder } from "@/store/slices/ordersSlice";
import { fetchTransportTypes } from "@/store/slices/transportTypesSlice";

interface LineDraft {
  itemId: string;
  quantity: number;
}

export default function NewOrderPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { notifyError, notifySuccess } = useNotify();

  const customers = useAppSelector((state) => state.customers.items);
  const transportTypes = useAppSelector((state) => state.transportTypes.items);
  const items = useAppSelector((state) => state.items.items);

  const [customerId, setCustomerId] = useState("");
  const [transportTypeId, setTransportTypeId] = useState("");
  const [lines, setLines] = useState<LineDraft[]>([{ itemId: "", quantity: 1 }]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchCustomers());
    dispatch(fetchTransportTypes());
    dispatch(fetchItems());
  }, [dispatch]);

  const authorizedTransports = useMemo(() => {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) return [];
    return transportTypes.filter((t) =>
      customer.authorizedTransportTypeIds.includes(t.id),
    );
  }, [customerId, customers, transportTypes]);

  useEffect(() => {
    if (transportTypeId && !authorizedTransports.some((t) => t.id === transportTypeId)) {
      setTransportTypeId("");
    }
  }, [authorizedTransports, transportTypeId]);

  function updateLine(index: number, patch: Partial<LineDraft>) {
    setLines((current) =>
      current.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const payload = {
      customerId,
      transportTypeId,
      items: lines.filter((l) => l.itemId),
    };

    const parsed = createOrderSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        fieldErrors[issue.path.join(".")] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const order = await dispatch(createOrder(parsed.data)).unwrap();
      notifySuccess("Ordem de venda criada com sucesso.");
      router.push(`/ordens/${order.id}`);
    } catch (error) {
      notifyError(error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Nova Ordem de Venda"
        description="Associe cliente, transporte autorizado e itens do catálogo"
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card title="Dados principais">
          <div className="grid gap-4 md:grid-cols-2">
            <Select
              label="Cliente"
              name="customerId"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              placeholder="Selecione um cliente"
              options={customers.map((c) => ({ value: c.id, label: c.name }))}
              error={errors.customerId}
            />
            <Select
              label="Tipo de transporte"
              name="transportTypeId"
              value={transportTypeId}
              onChange={(e) => setTransportTypeId(e.target.value)}
              placeholder={
                customerId ? "Selecione um transporte autorizado" : "Selecione o cliente primeiro"
              }
              options={authorizedTransports.map((t) => ({ value: t.id, label: t.name }))}
              error={errors.transportTypeId}
              disabled={!customerId}
            />
          </div>
        </Card>

        <Card
          title="Itens"
          action={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setLines((current) => [...current, { itemId: "", quantity: 1 }])}
            >
              Adicionar item
            </Button>
          }
        >
          <div className="space-y-3">
            {lines.map((line, index) => (
              <div key={index} className="grid gap-3 md:grid-cols-[1fr_160px_auto]">
                <Select
                  label={index === 0 ? "Item" : undefined}
                  value={line.itemId}
                  onChange={(e) => updateLine(index, { itemId: e.target.value })}
                  placeholder="Selecione um item"
                  options={items.map((item) => ({
                    value: item.id,
                    label: `${item.sku} — ${item.name}`,
                  }))}
                />
                <Input
                  label={index === 0 ? "Quantidade" : undefined}
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(e) =>
                    updateLine(index, { quantity: Number(e.target.value) || 1 })
                  }
                />
                <div className={index === 0 ? "pt-6" : ""}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={lines.length === 1}
                    onClick={() => setLines((current) => current.filter((_, i) => i !== index))}
                  >
                    Remover
                  </Button>
                </div>
              </div>
            ))}
            {errors.items && <p className="text-xs text-danger">{errors.items}</p>}
          </div>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Salvando..." : "Criar ordem"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.back()}>
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  );
}
