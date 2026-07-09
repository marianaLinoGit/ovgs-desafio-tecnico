"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LoadingState, PageHeader, TableShell, Td, Th } from "@/components/ui/PageElements";
import { itemSchema } from "@/domain/validators";
import { useNotify } from "@/hooks/useNotify";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createItem, fetchItems } from "@/store/slices/itemsSlice";
import { formatDateTime } from "@/lib/utils";

export default function ItemsPage() {
  const dispatch = useAppDispatch();
  const { notifyError, notifySuccess } = useNotify();
  const items = useAppSelector((state) => state.items.items);
  const loading = useAppSelector((state) => state.items.loading);

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unit, setUnit] = useState("UN");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchItems());
  }, [dispatch]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const parsed = itemSchema.safeParse({ sku, name, description, unit });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        fieldErrors[String(issue.path[0])] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await dispatch(createItem(parsed.data)).unwrap();
      notifySuccess("Item cadastrado com sucesso.");
      setSku("");
      setName("");
      setDescription("");
      setUnit("UN");
    } catch (error) {
      notifyError(error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Itens"
        description="Catálogo de itens vinculáveis às Ordens de Venda"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Novo item">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="SKU" value={sku} onChange={(e) => setSku(e.target.value)} error={errors.sku} />
            <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <Input
              label="Descrição"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Input label="Unidade" value={unit} onChange={(e) => setUnit(e.target.value)} error={errors.unit} />
            <Button type="submit" disabled={submitting}>
              {submitting ? "Salvando..." : "Cadastrar item"}
            </Button>
          </form>
        </Card>

        <Card title="Itens cadastrados">
          {loading ? (
            <LoadingState />
          ) : (
            <TableShell>
              <thead>
                <tr>
                  <Th>SKU</Th>
                  <Th>Nome</Th>
                  <Th>Unidade</Th>
                  <Th>Criado em</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id}>
                    <Td>{item.sku}</Td>
                    <Td>{item.name}</Td>
                    <Td>{item.unit}</Td>
                    <Td>{formatDateTime(item.createdAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          )}
        </Card>
      </div>
    </div>
  );
}
