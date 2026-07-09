import { v4 as uuidv4 } from "uuid";
import {
  AuditActionType,
  AuditEntityType,
  OrderStatus,
  type AuditEvent,
  type Customer,
  type Item,
  type SalesOrder,
  type TransportType,
} from "@/domain/types";
import { getDb } from "./database";

const SEED_KEY = "ovgs-seed-applied-v1";

function now(): string {
  return new Date().toISOString();
}

export async function seedDatabaseIfNeeded(): Promise<void> {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(SEED_KEY) === "true") return;

  const db = getDb();
  const existing = await db.transportTypes.count();
  if (existing > 0) {
    localStorage.setItem(SEED_KEY, "true");
    return;
  }

  const transportTruck: TransportType = {
    id: uuidv4(),
    name: "Caminhão",
    description: "Transporte rodoviário padrão",
    active: true,
    createdAt: now(),
    updatedAt: now(),
  };

  const transportTrailer: TransportType = {
    id: uuidv4(),
    name: "Carreta",
    description: "Transporte de alto volume",
    active: true,
    createdAt: now(),
    updatedAt: now(),
  };

  const transportBitruck: TransportType = {
    id: uuidv4(),
    name: "Bi-truck",
    description: "Transporte intermediário",
    active: true,
    createdAt: now(),
    updatedAt: now(),
  };

  const transportTypes = [transportTruck, transportTrailer, transportBitruck];

  const customerAlpha: Customer = {
    id: uuidv4(),
    name: "Distribuidora Alpha Ltda",
    document: "12.345.678/0001-90",
    email: "contato@alpha.com.br",
    phone: "(11) 3000-0000",
    authorizedTransportTypeIds: [transportTruck.id, transportTrailer.id],
    createdAt: now(),
    updatedAt: now(),
  };

  const customerBeta: Customer = {
    id: uuidv4(),
    name: "Comércio Beta S.A.",
    document: "98.765.432/0001-10",
    email: "compras@beta.com.br",
    authorizedTransportTypeIds: [transportTruck.id, transportBitruck.id],
    createdAt: now(),
    updatedAt: now(),
  };

  const itemA: Item = {
    id: uuidv4(),
    sku: "SKU-001",
    name: "Ração Premium 15kg",
    description: "Ração para cães adultos",
    unit: "UN",
    createdAt: now(),
  };

  const itemB: Item = {
    id: uuidv4(),
    sku: "SKU-002",
    name: "Areia Sanitária 10kg",
    unit: "UN",
    createdAt: now(),
  };

  const itemC: Item = {
    id: uuidv4(),
    sku: "SKU-003",
    name: "Antipulgas 4 doses",
    unit: "CX",
    createdAt: now(),
  };

  const sampleOrder: SalesOrder = {
    id: uuidv4(),
    code: "OV-2026-0001",
    customerId: customerAlpha.id,
    transportTypeId: transportTruck.id,
    status: OrderStatus.PLANEJADA,
    items: [
      { itemId: itemA.id, sku: itemA.sku, name: itemA.name, quantity: 10 },
      { itemId: itemB.id, sku: itemB.sku, name: itemB.name, quantity: 5 },
    ],
    createdAt: now(),
    updatedAt: now(),
  };

  const auditEvent: AuditEvent = {
    id: uuidv4(),
    timestamp: now(),
    actionType: AuditActionType.ORDER_CREATED,
    entityType: AuditEntityType.ORDER,
    entityId: sampleOrder.id,
    newState: OrderStatus.CRIADA,
    metadata: { code: sampleOrder.code },
  };

  await db.transaction(
    "rw",
    [db.transportTypes, db.customers, db.items, db.orders, db.auditEvents],
    async () => {
      await db.transportTypes.bulkAdd(transportTypes);
      await db.customers.bulkAdd([customerAlpha, customerBeta]);
      await db.items.bulkAdd([itemA, itemB, itemC]);
      await db.orders.add(sampleOrder);
      await db.auditEvents.add(auditEvent);
    },
  );

  localStorage.setItem(SEED_KEY, "true");
}

export async function resetDatabase(): Promise<void> {
  if (typeof window === "undefined") return;

  const db = getDb();
  await db.transaction(
    "rw",
    [db.transportTypes, db.customers, db.items, db.orders, db.auditEvents],
    async () => {
      await db.transportTypes.clear();
      await db.customers.clear();
      await db.items.clear();
      await db.orders.clear();
      await db.auditEvents.clear();
    },
  );

  localStorage.removeItem(SEED_KEY);
  await seedDatabaseIfNeeded();
}
