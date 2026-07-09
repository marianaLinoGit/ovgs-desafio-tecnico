import Dexie, { type Table } from "dexie";
import type {
  AuditEvent,
  Customer,
  Item,
  SalesOrder,
  TransportType,
} from "@/domain/types";

export class OvgsDatabase extends Dexie {
  customers!: Table<Customer, string>;
  transportTypes!: Table<TransportType, string>;
  items!: Table<Item, string>;
  orders!: Table<SalesOrder, string>;
  auditEvents!: Table<AuditEvent, string>;

  constructor() {
    super("ovgs-db");

    this.version(1).stores({
      customers: "id, name, document, updatedAt",
      transportTypes: "id, name, active, updatedAt",
      items: "id, sku, name, createdAt",
      orders: "id, code, customerId, transportTypeId, status, createdAt, updatedAt",
      auditEvents: "id, timestamp, entityType, entityId, actionType",
    });
  }
}

let dbInstance: OvgsDatabase | null = null;

export function getDb(): OvgsDatabase {
  if (typeof window === "undefined") {
    throw new Error("Banco de dados disponível apenas no cliente.");
  }

  if (!dbInstance) {
    dbInstance = new OvgsDatabase();
  }

  return dbInstance;
}
