import { InvalidTransitionError } from "./errors";
import { OrderStatus, type SalesOrder } from "./types";

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.CRIADA]: [OrderStatus.PLANEJADA],
  [OrderStatus.PLANEJADA]: [OrderStatus.AGENDADA],
  [OrderStatus.AGENDADA]: [OrderStatus.EM_TRANSPORTE],
  [OrderStatus.EM_TRANSPORTE]: [OrderStatus.ENTREGUE],
  [OrderStatus.ENTREGUE]: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return VALID_TRANSITIONS[from].includes(to);
}

export function getNextStatuses(current: OrderStatus): OrderStatus[] {
  return VALID_TRANSITIONS[current];
}

export function getAvailableNextStatuses(order: SalesOrder): OrderStatus[] {
  const next = getNextStatuses(order.status);

  if (order.status === OrderStatus.PLANEJADA) {
    return next.filter((status) => status !== OrderStatus.AGENDADA);
  }

  return next;
}

export function assertValidTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) {
    throw new InvalidTransitionError(from, to);
  }
}

export function getStatusFlow(): OrderStatus[] {
  return [
    OrderStatus.CRIADA,
    OrderStatus.PLANEJADA,
    OrderStatus.AGENDADA,
    OrderStatus.EM_TRANSPORTE,
    OrderStatus.ENTREGUE,
  ];
}
