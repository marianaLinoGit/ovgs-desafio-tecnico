"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LoadingState, PageHeader, TableShell, Td, Th } from "@/components/ui/PageElements";
import { transportTypeSchema } from "@/domain/validators";
import type { TransportType } from "@/domain/types";
import { useNotify } from "@/hooks/useNotify";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  createTransportType,
  fetchTransportTypes,
  updateTransportType,
} from "@/store/slices/transportTypesSlice";

export default function TransportTypesPage() {
  const dispatch = useAppDispatch();
  const { notifyError, notifySuccess } = useNotify();
  const transportTypes = useAppSelector((state) => state.transportTypes.items);
  const loading = useAppSelector((state) => state.transportTypes.loading);

  const [editing, setEditing] = useState<TransportType | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [active, setActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchTransportTypes());
  }, [dispatch]);

  function resetForm() {
    setEditing(null);
    setName("");
    setDescription("");
    setActive(true);
    setErrors({});
  }

  function startEdit(type: TransportType) {
    setEditing(type);
    setName(type.name);
    setDescription(type.description ?? "");
    setActive(type.active);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const parsed = transportTypeSchema.safeParse({ name, description, active });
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
      if (editing) {
        await dispatch(updateTransportType({ id: editing.id, ...parsed.data })).unwrap();
        notifySuccess("Tipo de transporte atualizado.");
      } else {
        await dispatch(createTransportType(parsed.data)).unwrap();
        notifySuccess("Tipo de transporte criado.");
      }
      resetForm();
    } catch (error) {
      notifyError(error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Tipos de Transporte"
        description="Modalidades extensíveis sem alteração das regras de negócio"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={editing ? "Editar tipo" : "Novo tipo de transporte"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <Input
              label="Descrição"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
              Ativo
            </label>
            <div className="flex gap-3">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Salvando..." : editing ? "Atualizar" : "Cadastrar"}
              </Button>
              {editing && (
                <Button type="button" variant="secondary" onClick={resetForm}>
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </Card>

        <Card title="Tipos cadastrados">
          {loading ? (
            <LoadingState />
          ) : (
            <TableShell>
              <thead>
                <tr>
                  <Th>Nome</Th>
                  <Th>Descrição</Th>
                  <Th>Status</Th>
                  <Th>Ações</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transportTypes.map((type) => (
                  <tr key={type.id}>
                    <Td>{type.name}</Td>
                    <Td>{type.description ?? "—"}</Td>
                    <Td>{type.active ? "Ativo" : "Inativo"}</Td>
                    <Td>
                      <Button variant="ghost" size="sm" onClick={() => startEdit(type)}>
                        Editar
                      </Button>
                    </Td>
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
