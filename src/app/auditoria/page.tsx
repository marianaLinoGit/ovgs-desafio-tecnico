"use client";

import { useCallback, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { LoadingState, PageHeader, TableShell, Td, Th } from "@/components/ui/PageElements";
import type { AuditEvent } from "@/domain/types";
import {
  formatAuditState,
  getAuditActionLabel,
  getAuditEntityLabel,
} from "@/lib/audit-display";
import { formatDateTime } from "@/lib/utils";
import { ListToolbar, usePaginatedSearch } from "@/hooks/usePaginatedSearch";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAuditEvents } from "@/store/slices/auditSlice";

export default function AuditPage() {
  const dispatch = useAppDispatch();
  const events = useAppSelector((state) => state.audit.events);
  const loading = useAppSelector((state) => state.audit.loading);

  useEffect(() => {
    dispatch(fetchAuditEvents());
  }, [dispatch]);

  const filterFn = useCallback((event: AuditEvent, term: string) => {
    const label = [
      getAuditActionLabel(event),
      getAuditEntityLabel(event),
      event.previousState ?? "",
      event.newState ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return label.includes(term);
  }, []);

  const { search, setSearch, page, setPage, totalPages, paginated, totalItems } =
    usePaginatedSearch(events, filterFn);

  return (
    <div>
      <PageHeader
        title="Auditoria"
        description="Rastreabilidade das principais alterações do sistema"
      />

      <Card>
        {loading ? (
          <LoadingState />
        ) : (
          <>
            <ListToolbar
              search={search}
              onSearchChange={setSearch}
              placeholder="Buscar por ação, ordem ou estado..."
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={totalItems}
            />
            <TableShell>
              <thead>
                <tr>
                  <Th>Data/Hora</Th>
                  <Th>Ação</Th>
                  <Th>Entidade</Th>
                  <Th>Estado anterior</Th>
                  <Th>Estado posterior</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((event) => (
                  <tr key={event.id} data-testid="audit-row">
                    <Td>{formatDateTime(event.timestamp)}</Td>
                    <Td>{getAuditActionLabel(event)}</Td>
                    <Td>{getAuditEntityLabel(event)}</Td>
                    <Td className="max-w-xs truncate">
                      {formatAuditState(event, event.previousState)}
                    </Td>
                    <Td className="max-w-xs truncate">
                      {formatAuditState(event, event.newState)}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          </>
        )}
      </Card>
    </div>
  );
}
