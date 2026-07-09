export enum OrderStatus {
  CRIADA = "CRIADA",
  PLANEJADA = "PLANEJADA",
  AGENDADA = "AGENDADA",
  EM_TRANSPORTE = "EM_TRANSPORTE",
  ENTREGUE = "ENTREGUE",
}

export enum AuditActionType {
  ORDER_CREATED = "ORDER_CREATED",
  STATUS_CHANGED = "STATUS_CHANGED",
  SCHEDULE_CHANGED = "SCHEDULE_CHANGED",
  TRANSPORT_CHANGED = "TRANSPORT_CHANGED",
}

export enum AuditEntityType {
  ORDER = "ORDER",
  CUSTOMER = "CUSTOMER",
  TRANSPORT_TYPE = "TRANSPORT_TYPE",
  ITEM = "ITEM",
}

export interface TransportType {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  document: string;
  email?: string;
  phone?: string;
  authorizedTransportTypeIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Item {
  id: string;
  sku: string;
  name: string;
  description?: string;
  unit: string;
  createdAt: string;
}

export interface OrderLineItem {
  itemId: string;
  sku: string;
  name: string;
  quantity: number;
}

export interface DeliverySchedule {
  deliveryDate: string;
  windowStart: string;
  windowEnd: string;
  confirmed: boolean;
  confirmedAt?: string;
}

export interface SalesOrder {
  id: string;
  code: string;
  customerId: string;
  transportTypeId: string;
  status: OrderStatus;
  items: OrderLineItem[];
  schedule?: DeliverySchedule;
  createdAt: string;
  updatedAt: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actionType: AuditActionType;
  entityType: AuditEntityType;
  entityId: string;
  previousState?: string;
  newState?: string;
  metadata?: Record<string, unknown>;
}

export interface CreateCustomerInput {
  name: string;
  document: string;
  email?: string;
  phone?: string;
  authorizedTransportTypeIds: string[];
}

export interface UpdateCustomerInput extends CreateCustomerInput {
  id: string;
}

export interface CreateTransportTypeInput {
  name: string;
  description?: string;
  active?: boolean;
}

export interface UpdateTransportTypeInput extends CreateTransportTypeInput {
  id: string;
}

export interface CreateItemInput {
  sku: string;
  name: string;
  description?: string;
  unit: string;
}

export interface CreateOrderInput {
  customerId: string;
  transportTypeId: string;
  items: { itemId: string; quantity: number }[];
}

export interface UpdateOrderStatusInput {
  orderId: string;
  status: OrderStatus;
}

export interface UpdateOrderScheduleInput {
  orderId: string;
  deliveryDate: string;
  windowStart: string;
  windowEnd: string;
  confirmed?: boolean;
}

export interface UpdateOrderTransportInput {
  orderId: string;
  transportTypeId: string;
}

export interface OrderFilters {
  status?: OrderStatus;
  customerId?: string;
  transportTypeId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.CRIADA]: "Criada",
  [OrderStatus.PLANEJADA]: "Planejada",
  [OrderStatus.AGENDADA]: "Agendada",
  [OrderStatus.EM_TRANSPORTE]: "Em transporte",
  [OrderStatus.ENTREGUE]: "Entregue",
};

export const AUDIT_ACTION_LABELS: Record<AuditActionType, string> = {
  [AuditActionType.ORDER_CREATED]: "Ordem criada",
  [AuditActionType.STATUS_CHANGED]: "Status alterado",
  [AuditActionType.SCHEDULE_CHANGED]: "Agendamento alterado",
  [AuditActionType.TRANSPORT_CHANGED]: "Transporte alterado",
};
