import type {
  AuditEvent,
  CreateCustomerInput,
  CreateItemInput,
  CreateOrderInput,
  CreateTransportTypeInput,
  Customer,
  Item,
  OrderFilters,
  OrderStatus,
  SalesOrder,
  TransportType,
  UpdateCustomerInput,
  UpdateOrderScheduleInput,
  UpdateOrderStatusInput,
  UpdateOrderTransportInput,
  UpdateTransportTypeInput,
} from "@/domain/types";
import { apiRequest } from "./http-client";

function buildQuery(filters?: OrderFilters): string {
  if (!filters) return "";

  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.customerId) params.set("customerId", filters.customerId);
  if (filters.transportTypeId) params.set("transportTypeId", filters.transportTypeId);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);

  const query = params.toString();
  return query ? `?${query}` : "";
}

export const customersApi = {
  list: () => apiRequest<Customer[]>("/customers"),
  create: (input: CreateCustomerInput) =>
    apiRequest<Customer>("/customers", { method: "POST", body: JSON.stringify(input) }),
  update: (input: UpdateCustomerInput) =>
    apiRequest<Customer>(`/customers/${input.id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
};

export const transportTypesApi = {
  list: () => apiRequest<TransportType[]>("/transport-types"),
  create: (input: CreateTransportTypeInput) =>
    apiRequest<TransportType>("/transport-types", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  update: (input: UpdateTransportTypeInput) =>
    apiRequest<TransportType>(`/transport-types/${input.id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
};

export const itemsApi = {
  list: () => apiRequest<Item[]>("/items"),
  create: (input: CreateItemInput) =>
    apiRequest<Item>("/items", { method: "POST", body: JSON.stringify(input) }),
};

export const ordersApi = {
  list: (filters?: OrderFilters) =>
    apiRequest<SalesOrder[]>(`/orders${buildQuery(filters)}`),
  getById: (id: string) => apiRequest<SalesOrder>(`/orders/${id}`),
  create: (input: CreateOrderInput) =>
    apiRequest<SalesOrder>("/orders", { method: "POST", body: JSON.stringify(input) }),
  updateStatus: (input: UpdateOrderStatusInput) =>
    apiRequest<SalesOrder>(`/orders/${input.orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: input.status }),
    }),
  updateSchedule: (input: UpdateOrderScheduleInput) =>
    apiRequest<SalesOrder>(`/orders/${input.orderId}/schedule`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  updateTransport: (input: UpdateOrderTransportInput) =>
    apiRequest<SalesOrder>(`/orders/${input.orderId}/transport`, {
      method: "PATCH",
      body: JSON.stringify({ transportTypeId: input.transportTypeId }),
    }),
  listSchedulable: () => apiRequest<SalesOrder[]>("/orders/schedulable"),
  stats: () => apiRequest<Record<OrderStatus, number>>("/orders/stats"),
};

export const auditApi = {
  list: (entityId?: string) => {
    const query = entityId ? `?entityId=${entityId}` : "";
    return apiRequest<AuditEvent[]>(`/audit${query}`);
  },
};
