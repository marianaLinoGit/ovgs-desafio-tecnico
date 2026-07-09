"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { LoadingState, PageHeader, TableShell, Td, Th } from "@/components/ui/PageElements";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { OrderStatus } from "@/domain/types";
import { ListToolbar, usePaginatedSearch } from "@/hooks/usePaginatedSearch";
import { formatDateTime } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCustomers } from "@/store/slices/customersSlice";
import { fetchOrders, setFilters } from "@/store/slices/ordersSlice";
import { fetchTransportTypes } from "@/store/slices/transportTypesSlice";
import type { SalesOrder } from "@/domain/types";

export default function MonitoringPage() {
  const dispatch = useAppDispatch();
  const orders = useAppSelector((state) => state.orders.items);
  const customers = useAppSelector((state) => state.customers.items);
  const transportTypes = useAppSelector((state) => state.transportTypes.items);
  const loading = useAppSelector((state) => state.orders.loading);

  const [status, setStatus] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [transportTypeId, setTransportTypeId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    dispatch(fetchCustomers());
    dispatch(fetchTransportTypes());
    dispatch(fetchOrders());
  }, [dispatch]);

  function applyFilters() {
    const filters = {
      status: status ? (status as OrderStatus) : undefined,
      customerId: customerId || undefined,
      transportTypeId: transportTypeId || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    };
    dispatch(setFilters(filters));
    dispatch(fetchOrders(filters));
  }

  function clearFilters() {
    setStatus("");
    setCustomerId("");
    setTransportTypeId("");
    setDateFrom("");
    setDateTo("");
    dispatch(setFilters({}));
    dispatch(fetchOrders());
  }

  const filterFn = useCallback(
    (order: SalesOrder, term: string) => {
      const customer = customers.find((c) => c.id === order.customerId);
      const haystack = [order.code, customer?.name ?? "", order.status].join(" ").toLowerCase();
      return haystack.includes(term);
    },
    [customers],
  );

  const { search, setSearch, page, setPage, totalPages, paginated, totalItems } =
    usePaginatedSearch(orders, filterFn);

  return (
    <div>
      <PageHeader
        title="Monitoramento Operacional"
        description="Consultas com filtros por status, cliente, transporte e data"
      />

      <Card title="Filtros" className="mb-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            placeholder="Todos"
            options={Object.values(OrderStatus).map((value) => ({
              value,
              label: value.replaceAll("_", " "),
            }))}
          />
          <Select
            label="Cliente"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            placeholder="Todos"
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            label="Transporte"
            value={transportTypeId}
            onChange={(e) => setTransportTypeId(e.target.value)}
            placeholder="Todos"
            options={transportTypes.map((t) => ({ value: t.id, label: t.name }))}
          />
          <Input label="Data inicial" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          <Input label="Data final" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
        <div className="mt-4 flex gap-3">
          <Button onClick={applyFilters} data-testid="apply-filters">Aplicar filtros</Button>
          <Button variant="secondary" onClick={clearFilters}>
            Limpar
          </Button>
        </div>
      </Card>

      {loading ? (
        <LoadingState />
      ) : (
        <>
          <ListToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Refinar resultados..."
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={totalItems}
          />
          <TableShell>
            <thead>
              <tr>
                <Th>Código</Th>
                <Th>Cliente</Th>
                <Th>Transporte</Th>
                <Th>Status</Th>
                <Th>Criada em</Th>
                <Th>Ações</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginated.map((order) => {
                const customer = customers.find((c) => c.id === order.customerId);
                const transport = transportTypes.find((t) => t.id === order.transportTypeId);

                return (
                  <tr key={order.id}>
                    <Td>{order.code}</Td>
                    <Td>{customer?.name ?? "—"}</Td>
                    <Td>{transport?.name ?? "—"}</Td>
                    <Td>
                      <StatusBadge status={order.status} />
                    </Td>
                    <Td>{formatDateTime(order.createdAt)}</Td>
                    <Td>
                      <Link href={`/ordens/${order.id}`}>
                        <Button variant="ghost" size="sm">
                          Ver
                        </Button>
                      </Link>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableShell>
        </>
      )}
    </div>
  );
}
