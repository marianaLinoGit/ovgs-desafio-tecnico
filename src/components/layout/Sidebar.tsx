"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  ClipboardList,
  History,
  LayoutDashboard,
  Menu,
  Package,
  ShoppingCart,
  Truck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleSidebar } from "@/store/slices/uiSlice";

const navItems = [
  { href: "/", label: "Painel", icon: LayoutDashboard },
  { href: "/ordens", label: "Ordens de Venda", icon: ShoppingCart },
  { href: "/monitoramento", label: "Monitoramento", icon: ClipboardList },
  { href: "/agendamento", label: "Central de Agendamento", icon: CalendarClock },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/tipos-transporte", label: "Tipos de Transporte", icon: Truck },
  { href: "/itens", label: "Itens", icon: Package },
  { href: "/auditoria", label: "Auditoria", icon: History },
];

export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.ui.sidebarOpen);

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-4 z-40 rounded-lg border border-border bg-white p-2 shadow-sm lg:hidden"
        onClick={() => dispatch(toggleSidebar())}
        aria-label="Alternar menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-72 border-r border-border bg-white transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-border px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">OVGS</p>
            <h1 className="text-lg font-bold">Gestão de Ordens</h1>
            <p className="text-xs text-muted">Desafio Técnico Frontend</p>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-4">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-blue-50 text-primary"
                      : "text-slate-700 hover:bg-slate-50 hover:text-foreground",
                  )}
                  onClick={() => {
                    if (window.innerWidth < 1024) dispatch(toggleSidebar());
                  }}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
          aria-label="Fechar menu"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}
    </>
  );
}
