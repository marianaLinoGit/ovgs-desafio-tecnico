import { http, HttpResponse } from "msw";
import type {
  CreateCustomerInput,
  CreateItemInput,
  CreateOrderInput,
  CreateTransportTypeInput,
  OrderFilters,
  OrderStatus,
  UpdateCustomerInput,
  UpdateOrderScheduleInput,
  UpdateTransportTypeInput,
} from "@/domain/types";
import { toApiError } from "@/lib/api/http-client";
import * as auditRepo from "@/lib/repositories/audit.repository";
import * as customerRepo from "@/lib/repositories/customer.repository";
import * as itemRepo from "@/lib/repositories/item.repository";
import * as orderRepo from "@/lib/repositories/order.repository";
import * as transportRepo from "@/lib/repositories/transport-type.repository";

function handleError(error: unknown) {
  const apiError = toApiError(error);
  return HttpResponse.json({ message: apiError.message }, { status: apiError.status });
}

function parseOrderFilters(url: URL): OrderFilters {
  return {
    status: (url.searchParams.get("status") as OrderStatus | null) ?? undefined,
    customerId: url.searchParams.get("customerId") ?? undefined,
    transportTypeId: url.searchParams.get("transportTypeId") ?? undefined,
    dateFrom: url.searchParams.get("dateFrom") ?? undefined,
    dateTo: url.searchParams.get("dateTo") ?? undefined,
  };
}

export const handlers = [
  http.get("/api/v1/customers", async () => {
    try {
      return HttpResponse.json(await customerRepo.listCustomers());
    } catch (error) {
      return handleError(error);
    }
  }),

  http.post("/api/v1/customers", async ({ request }) => {
    try {
      const body = (await request.json()) as CreateCustomerInput;
      return HttpResponse.json(await customerRepo.createCustomer(body), { status: 201 });
    } catch (error) {
      return handleError(error);
    }
  }),

  http.put("/api/v1/customers/:id", async ({ params, request }) => {
    try {
      const body = (await request.json()) as UpdateCustomerInput;
      return HttpResponse.json(
        await customerRepo.updateCustomer({ ...body, id: String(params.id) }),
      );
    } catch (error) {
      return handleError(error);
    }
  }),

  http.get("/api/v1/transport-types", async () => {
    try {
      return HttpResponse.json(await transportRepo.listTransportTypes());
    } catch (error) {
      return handleError(error);
    }
  }),

  http.post("/api/v1/transport-types", async ({ request }) => {
    try {
      const body = (await request.json()) as CreateTransportTypeInput;
      return HttpResponse.json(await transportRepo.createTransportType(body), { status: 201 });
    } catch (error) {
      return handleError(error);
    }
  }),

  http.put("/api/v1/transport-types/:id", async ({ params, request }) => {
    try {
      const body = (await request.json()) as UpdateTransportTypeInput;
      return HttpResponse.json(
        await transportRepo.updateTransportType({ ...body, id: String(params.id) }),
      );
    } catch (error) {
      return handleError(error);
    }
  }),

  http.get("/api/v1/items", async () => {
    try {
      return HttpResponse.json(await itemRepo.listItems());
    } catch (error) {
      return handleError(error);
    }
  }),

  http.post("/api/v1/items", async ({ request }) => {
    try {
      const body = (await request.json()) as CreateItemInput;
      return HttpResponse.json(await itemRepo.createItem(body), { status: 201 });
    } catch (error) {
      return handleError(error);
    }
  }),

  http.get("/api/v1/orders/stats", async () => {
    try {
      return HttpResponse.json(await orderRepo.getOrderStats());
    } catch (error) {
      return handleError(error);
    }
  }),

  http.get("/api/v1/orders/schedulable", async () => {
    try {
      return HttpResponse.json(await orderRepo.listSchedulableOrders());
    } catch (error) {
      return handleError(error);
    }
  }),

  http.get("/api/v1/orders", async ({ request }) => {
    try {
      const url = new URL(request.url);
      return HttpResponse.json(await orderRepo.listOrders(parseOrderFilters(url)));
    } catch (error) {
      return handleError(error);
    }
  }),

  http.get("/api/v1/orders/:id", async ({ params }) => {
    try {
      return HttpResponse.json(await orderRepo.getOrder(String(params.id)));
    } catch (error) {
      return handleError(error);
    }
  }),

  http.post("/api/v1/orders", async ({ request }) => {
    try {
      const body = (await request.json()) as CreateOrderInput;
      return HttpResponse.json(await orderRepo.createOrder(body), { status: 201 });
    } catch (error) {
      return handleError(error);
    }
  }),

  http.patch("/api/v1/orders/:id/status", async ({ params, request }) => {
    try {
      const body = (await request.json()) as { status: OrderStatus };
      return HttpResponse.json(
        await orderRepo.updateOrderStatus({
          orderId: String(params.id),
          status: body.status,
        }),
      );
    } catch (error) {
      return handleError(error);
    }
  }),

  http.patch("/api/v1/orders/:id/schedule", async ({ params, request }) => {
    try {
      const body = (await request.json()) as Omit<UpdateOrderScheduleInput, "orderId">;
      return HttpResponse.json(
        await orderRepo.updateOrderSchedule({
          ...body,
          orderId: String(params.id),
        }),
      );
    } catch (error) {
      return handleError(error);
    }
  }),

  http.patch("/api/v1/orders/:id/transport", async ({ params, request }) => {
    try {
      const body = (await request.json()) as { transportTypeId: string };
      return HttpResponse.json(
        await orderRepo.updateOrderTransport({
          orderId: String(params.id),
          transportTypeId: body.transportTypeId,
        }),
      );
    } catch (error) {
      return handleError(error);
    }
  }),

  http.get("/api/v1/audit", async ({ request }) => {
    try {
      const url = new URL(request.url);
      const entityId = url.searchParams.get("entityId") ?? undefined;
      return HttpResponse.json(await auditRepo.listAuditEvents(entityId));
    } catch (error) {
      return handleError(error);
    }
  }),
];
