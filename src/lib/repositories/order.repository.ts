import { v4 as uuidv4 } from "uuid";
import { NotFoundError } from "@/domain/errors";
import { assertValidTransition } from "@/domain/order-state-machine";
import {
  assertOrderItemsExist,
  assertManualStatusTransition,
  assertStatusAllowsScheduling,
  assertStatusAllowsTransportChange,
  assertTransportAuthorizedForCustomer,
} from "@/domain/validators";
import {
  AuditActionType,
  AuditEntityType,
  OrderStatus,
  type CreateOrderInput,
  type OrderFilters,
  type SalesOrder,
  type UpdateOrderScheduleInput,
  type UpdateOrderStatusInput,
  type UpdateOrderTransportInput,
} from "@/domain/types";
import { getDb } from "@/lib/db/database";
import { getCustomer } from "./customer.repository";
import { listItems } from "./item.repository";
import { recordAuditEvent } from "./audit.repository";
import { getTransportType } from "./transport-type.repository";

function now(): string {
  return new Date().toISOString();
}

async function generateOrderCode(): Promise<string> {
  const count = await getDb().orders.count();
  const year = new Date().getFullYear();
  return `OV-${year}-${String(count + 1).padStart(4, "0")}`;
}

export async function listOrders(filters?: OrderFilters): Promise<SalesOrder[]> {
  let orders = await getDb().orders.orderBy("createdAt").reverse().toArray();

  if (filters?.status) {
    orders = orders.filter((o) => o.status === filters.status);
  }
  if (filters?.customerId) {
    orders = orders.filter((o) => o.customerId === filters.customerId);
  }
  if (filters?.transportTypeId) {
    orders = orders.filter((o) => o.transportTypeId === filters.transportTypeId);
  }
  if (filters?.dateFrom) {
    orders = orders.filter((o) => o.createdAt >= filters.dateFrom!);
  }
  if (filters?.dateTo) {
    const end = `${filters.dateTo}T23:59:59.999Z`;
    orders = orders.filter((o) => o.createdAt <= end);
  }

  return orders;
}

export async function getOrder(id: string): Promise<SalesOrder> {
  const order = await getDb().orders.get(id);
  if (!order) throw new NotFoundError("Ordem de venda", id);
  return order;
}

export async function createOrder(input: CreateOrderInput): Promise<SalesOrder> {
  const customer = await getCustomer(input.customerId);
  await getTransportType(input.transportTypeId);
  assertTransportAuthorizedForCustomer(customer, input.transportTypeId);

  const catalogItems = await listItems();
  assertOrderItemsExist(input.items, catalogItems);

  const lineItems = input.items.map((line) => {
    const item = catalogItems.find((i) => i.id === line.itemId)!;
    return {
      itemId: item.id,
      sku: item.sku,
      name: item.name,
      quantity: line.quantity,
    };
  });

  const order: SalesOrder = {
    id: uuidv4(),
    code: await generateOrderCode(),
    customerId: input.customerId,
    transportTypeId: input.transportTypeId,
    status: OrderStatus.CRIADA,
    items: lineItems,
    createdAt: now(),
    updatedAt: now(),
  };

  await getDb().orders.add(order);

  await recordAuditEvent({
    actionType: AuditActionType.ORDER_CREATED,
    entityType: AuditEntityType.ORDER,
    entityId: order.id,
    newState: order.status,
    metadata: { code: order.code, customerId: order.customerId },
  });

  return order;
}

export async function updateOrderStatus(
  input: UpdateOrderStatusInput,
): Promise<SalesOrder> {
  const order = await getOrder(input.orderId);
  assertValidTransition(order.status, input.status);
  assertManualStatusTransition(order, input.status);

  const previous = order.status;
  const updated: SalesOrder = {
    ...order,
    status: input.status,
    updatedAt: now(),
  };

  await getDb().orders.put(updated);

  await recordAuditEvent({
    actionType: AuditActionType.STATUS_CHANGED,
    entityType: AuditEntityType.ORDER,
    entityId: order.id,
    previousState: previous,
    newState: input.status,
    metadata: { code: order.code },
  });

  return updated;
}

export async function updateOrderSchedule(
  input: UpdateOrderScheduleInput,
): Promise<SalesOrder> {
  const order = await getOrder(input.orderId);
  assertStatusAllowsScheduling(order.status);

  const previousSchedule = order.schedule
    ? JSON.stringify(order.schedule)
    : undefined;

  const schedule = {
    deliveryDate: input.deliveryDate,
    windowStart: input.windowStart,
    windowEnd: input.windowEnd,
    confirmed: input.confirmed ?? order.schedule?.confirmed ?? false,
    confirmedAt:
      input.confirmed === true
        ? now()
        : input.confirmed === false
          ? undefined
          : order.schedule?.confirmedAt,
  };

  const updated: SalesOrder = {
    ...order,
    schedule,
    status:
      order.status === OrderStatus.PLANEJADA && schedule.confirmed
        ? OrderStatus.AGENDADA
        : order.status,
    updatedAt: now(),
  };

  if (
    order.status === OrderStatus.PLANEJADA &&
    updated.status === OrderStatus.AGENDADA
  ) {
    await recordAuditEvent({
      actionType: AuditActionType.STATUS_CHANGED,
      entityType: AuditEntityType.ORDER,
      entityId: order.id,
      previousState: OrderStatus.PLANEJADA,
      newState: OrderStatus.AGENDADA,
      metadata: { code: order.code, reason: "Agendamento confirmado" },
    });
  }

  await getDb().orders.put(updated);

  await recordAuditEvent({
    actionType: AuditActionType.SCHEDULE_CHANGED,
    entityType: AuditEntityType.ORDER,
    entityId: order.id,
    previousState: previousSchedule,
    newState: JSON.stringify(schedule),
    metadata: { code: order.code },
  });

  return updated;
}

export async function updateOrderTransport(
  input: UpdateOrderTransportInput,
): Promise<SalesOrder> {
  const order = await getOrder(input.orderId);
  assertStatusAllowsTransportChange(order.status);

  const customer = await getCustomer(order.customerId);
  assertTransportAuthorizedForCustomer(customer, input.transportTypeId);

  const previousType = await getTransportType(order.transportTypeId);
  const newType = await getTransportType(input.transportTypeId);

  const updated: SalesOrder = {
    ...order,
    transportTypeId: input.transportTypeId,
    updatedAt: now(),
  };

  await getDb().orders.put(updated);

  await recordAuditEvent({
    actionType: AuditActionType.TRANSPORT_CHANGED,
    entityType: AuditEntityType.ORDER,
    entityId: order.id,
    previousState: previousType.name,
    newState: newType.name,
    metadata: {
      code: order.code,
      previousTransportId: previousType.id,
      newTransportId: newType.id,
    },
  });

  return updated;
}

export async function listSchedulableOrders(): Promise<SalesOrder[]> {
  const orders = await listOrders();
  return orders.filter(
    (o) => o.status === OrderStatus.PLANEJADA || o.status === OrderStatus.AGENDADA,
  );
}

export async function getOrderStats(): Promise<Record<OrderStatus, number>> {
  const orders = await listOrders();
  return {
    [OrderStatus.CRIADA]: orders.filter((o) => o.status === OrderStatus.CRIADA).length,
    [OrderStatus.PLANEJADA]: orders.filter((o) => o.status === OrderStatus.PLANEJADA).length,
    [OrderStatus.AGENDADA]: orders.filter((o) => o.status === OrderStatus.AGENDADA).length,
    [OrderStatus.EM_TRANSPORTE]: orders.filter((o) => o.status === OrderStatus.EM_TRANSPORTE).length,
    [OrderStatus.ENTREGUE]: orders.filter((o) => o.status === OrderStatus.ENTREGUE).length,
  };
}
