"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LoadingState, PageHeader, TableShell, Td, Th } from "@/components/ui/PageElements";
import { customerSchema } from "@/domain/validators";
import type { Customer } from "@/domain/types";
import { useNotify } from "@/hooks/useNotify";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  createCustomer,
  fetchCustomers,
  updateCustomer,
} from "@/store/slices/customersSlice";
import { fetchTransportTypes } from "@/store/slices/transportTypesSlice";

export default function CustomersPage() {
  const dispatch = useAppDispatch();
  const { notifyError, notifySuccess } = useNotify();

  const customers = useAppSelector((state) => state.customers.items);
  const transportTypes = useAppSelector((state) => state.transportTypes.items);
  const loading = useAppSelector((state) => state.customers.loading);

  const [editing, setEditing] = useState<Customer | null>(null);
  const [name, setName] = useState("");
  const [document, setDocument] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [authorizedTransportTypeIds, setAuthorizedTransportTypeIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchCustomers());
    dispatch(fetchTransportTypes());
  }, [dispatch]);

  function resetForm() {
    setEditing(null);
    setName("");
    setDocument("");
    setEmail("");
    setPhone("");
    setAuthorizedTransportTypeIds([]);
    setErrors({});
  }

  function startEdit(customer: Customer) {
    setEditing(customer);
    setName(customer.name);
    setDocument(customer.document);
    setEmail(customer.email ?? "");
    setPhone(customer.phone ?? "");
    setAuthorizedTransportTypeIds(customer.authorizedTransportTypeIds);
  }

  function toggleTransport(id: string) {
    setAuthorizedTransportTypeIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrors({});

    const payload = {
      name,
      document,
      email,
      phone,
      authorizedTransportTypeIds,
    };

    const parsed = customerSchema.safeParse(payload);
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
        await dispatch(updateCustomer({ id: editing.id, ...parsed.data })).unwrap();
        notifySuccess("Cliente atualizado com sucesso.");
      } else {
        await dispatch(createCustomer(parsed.data)).unwrap();
        notifySuccess("Cliente criado com sucesso.");
      }
      resetForm();
      dispatch(fetchCustomers());
    } catch (error) {
      notifyError(error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Cadastro de clientes e tipos de transporte autorizados"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={editing ? "Editar cliente" : "Novo cliente"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <Input
              label="Documento"
              value={document}
              onChange={(e) => setDocument(e.target.value)}
              error={errors.document}
            />
            <Input label="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
            <Input label="Telefone" value={phone} onChange={(e) => setPhone(e.target.value)} />

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Transportes autorizados</legend>
              <div className="space-y-2">
                {transportTypes.map((type) => (
                  <label key={type.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={authorizedTransportTypeIds.includes(type.id)}
                      onChange={() => toggleTransport(type.id)}
                    />
                    {type.name}
                  </label>
                ))}
              </div>
              {errors.authorizedTransportTypeIds && (
                <p className="mt-1 text-xs text-danger">{errors.authorizedTransportTypeIds}</p>
              )}
            </fieldset>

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

        <Card title="Clientes cadastrados">
          {loading ? (
            <LoadingState />
          ) : (
            <TableShell>
              <thead>
                <tr>
                  <Th>Nome</Th>
                  <Th>Documento</Th>
                  <Th>Transportes</Th>
                  <Th>Ações</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <Td>{customer.name}</Td>
                    <Td>{customer.document}</Td>
                    <Td>
                      {customer.authorizedTransportTypeIds
                        .map((id) => transportTypes.find((t) => t.id === id)?.name)
                        .filter(Boolean)
                        .join(", ")}
                    </Td>
                    <Td>
                      <Button variant="ghost" size="sm" onClick={() => startEdit(customer)}>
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
