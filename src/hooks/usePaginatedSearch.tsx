"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";

export function usePaginatedSearch<T>(
  items: T[],
  filterFn: (item: T, term: string) => boolean,
  pageSize = 8,
) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) => filterFn(item, term));
  }, [items, search, filterFn]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  function setSearchTerm(value: string) {
    setSearch(value);
    setPage(1);
  }

  return {
    search,
    setSearch: setSearchTerm,
    page: currentPage,
    setPage,
    totalPages,
    filtered,
    paginated,
    totalItems: filtered.length,
  };
}

interface ListToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
}

export function ListToolbar({
  search,
  onSearchChange,
  placeholder = "Buscar...",
  page,
  totalPages,
  onPageChange,
  totalItems,
}: ListToolbarProps) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100 sm:max-w-xs"
        data-testid="list-search"
      />
      <div className="flex items-center gap-2 text-sm text-muted">
        <span>{totalItems} registro(s)</span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          data-testid="pagination-prev"
        >
          Anterior
        </Button>
        <span>
          {page} / {totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          data-testid="pagination-next"
        >
          Próxima
        </Button>
      </div>
    </div>
  );
}
