"use client";

import Link from "next/link";
import { useCallback, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState, LoadingState, PageHeader, TableShell, Td, Th } from "@/components/ui/PageElements";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ListToolbar, usePaginatedSearch } from "@/hooks/usePaginatedSearch";
import { formatDateTime } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCustomers } from "@/store/slices/customersSlice";
import { fetchOrders } from "@/store/slices/ordersSlice";
import { fetchTransportTypes } from "@/store/slices/transportTypesSlice";
import type { SalesOrder } from "@/domain/types";

export default function OrdersPage() {
  const dispatch = useAppDispatch();
  const orders = useAppSelector((state) => state.orders.items);
  const customers = useAppSelector((state) => state.customers.items);
  const transportTypes = useAppSelector((state) => state.transportTypes.items);
  const loading = useAppSelector((state) => state.orders.loading);

  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchCustomers());
    dispatch(fetchTransportTypes());
  }, [dispatch]);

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
        title="Ordens de Venda"
        description="Criação, consulta e acompanhamento das ordens"
        action={
          <Link href="/ordens/nova">
            <Button data-testid="new-order-button">Nova Ordem</Button>
          </Link>
        }
      />

      {loading ? (
        <LoadingState />
      ) : orders.length === 0 ? (
        <EmptyState
          title="Nenhuma ordem cadastrada"
          description="Crie a primeira ordem de venda para iniciar o fluxo operacional."
          action={
            <Link href="/ordens/nova">
              <Button>Criar ordem</Button>
            </Link>
          }
        />
      ) : (
        <>
          <ListToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Buscar por código, cliente ou status..."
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
                  <tr key={order.id} className="hover:bg-slate-50" data-testid="order-row">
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
                          Detalhes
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
