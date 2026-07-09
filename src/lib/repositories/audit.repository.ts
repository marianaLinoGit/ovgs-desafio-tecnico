import { v4 as uuidv4 } from "uuid";
import {
  AuditActionType,
  AuditEntityType,
  type AuditEvent,
} from "@/domain/types";
import { getDb } from "@/lib/db/database";

function now(): string {
  return new Date().toISOString();
}

export async function recordAuditEvent(
  input: Omit<AuditEvent, "id" | "timestamp">,
): Promise<AuditEvent> {
  const event: AuditEvent = {
    id: uuidv4(),
    timestamp: now(),
    ...input,
  };

  await getDb().auditEvents.add(event);
  return event;
}

export async function listAuditEvents(
  entityId?: string,
): Promise<AuditEvent[]> {
  const events = await getDb().auditEvents.orderBy("timestamp").reverse().toArray();

  if (!entityId) return events;
  return events.filter((e) => e.entityId === entityId);
}

export async function listAuditEventsByEntity(
  entityType: AuditEntityType,
  entityId: string,
): Promise<AuditEvent[]> {
  return getDb()
    .auditEvents
    .where("entityId")
    .equals(entityId)
    .filter((e) => e.entityType === entityType)
    .reverse()
    .sortBy("timestamp");
}

export { AuditActionType, AuditEntityType };
