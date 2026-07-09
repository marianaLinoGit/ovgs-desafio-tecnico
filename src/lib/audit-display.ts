import {
  AUDIT_ACTION_LABELS,
  AuditActionType,
  AuditEntityType,
  ORDER_STATUS_LABELS,
  type AuditEvent,
} from "@/domain/types";

export interface AuditDisplayContext {
  orderCodes?: Record<string, string>;
}

export function getAuditEntityLabel(
  event: AuditEvent,
  context: AuditDisplayContext = {},
): string {
  if (event.entityType === AuditEntityType.ORDER) {
    const code =
      (event.metadata?.code as string | undefined) ??
      context.orderCodes?.[event.entityId];
    return code ? `Ordem ${code}` : "Ordem de venda";
  }

  return event.entityType;
}

export function formatAuditState(
  event: AuditEvent,
  value?: string,
): string {
  if (!value) return "—";

  if (event.actionType === AuditActionType.STATUS_CHANGED) {
    return ORDER_STATUS_LABELS[value as keyof typeof ORDER_STATUS_LABELS] ?? value;
  }

  if (event.actionType === AuditActionType.SCHEDULE_CHANGED) {
    try {
      const schedule = JSON.parse(value) as {
        deliveryDate: string;
        windowStart: string;
        windowEnd: string;
        confirmed: boolean;
      };
      return `${schedule.deliveryDate} ${schedule.windowStart}-${schedule.windowEnd} (${
        schedule.confirmed ? "confirmado" : "pendente"
      })`;
    } catch {
      return value;
    }
  }

  return value;
}

export function getAuditActionLabel(event: AuditEvent): string {
  return AUDIT_ACTION_LABELS[event.actionType];
}
