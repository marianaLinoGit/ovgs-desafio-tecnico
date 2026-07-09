import { beforeEach, describe, expect, it } from "vitest";
import { InvalidTransitionError, ValidationError } from "@/domain/errors";
import { OrderStatus } from "@/domain/types";
import { ordersApi } from "@/lib/api/services";
import { getDb } from "@/lib/db/database";
import * as auditRepo from "@/lib/repositories/audit.repository";
import * as customerRepo from "@/lib/repositories/customer.repository";
import * as itemRepo from "@/lib/repositories/item.repository";
import * as orderRepo from "@/lib/repositories/order.repository";
import * as transportRepo from "@/lib/repositories/transport-type.repository";

describe("order repository integration", () => {
  beforeEach(async () => {
    const db = getDb();
    await db.transaction(
      "rw",
      [db.customers, db.transportTypes, db.items, db.orders, db.auditEvents],
      async () => {
        await db.customers.clear();
        await db.transportTypes.clear();
        await db.items.clear();
        await db.orders.clear();
        await db.auditEvents.clear();
      },
    );
  });

  it("cria ordem e avança status respeitando o fluxo", async () => {
    const transport = await transportRepo.createTransportType({ name: "Caminhão" });
    const customer = await customerRepo.createCustomer({
      name: "Cliente Teste",
      document: "12345678901234",
      authorizedTransportTypeIds: [transport.id],
    });
    const item = await itemRepo.createItem({
      sku: "SKU-TEST",
      name: "Item Teste",
      unit: "UN",
    });

    const order = await orderRepo.createOrder({
      customerId: customer.id,
      transportTypeId: transport.id,
      items: [{ itemId: item.id, quantity: 3 }],
    });

    expect(order.status).toBe(OrderStatus.CRIADA);

    const planned = await orderRepo.updateOrderStatus({
      orderId: order.id,
      status: OrderStatus.PLANEJADA,
    });

    expect(planned.status).toBe(OrderStatus.PLANEJADA);

    await expect(
      orderRepo.updateOrderStatus({
        orderId: order.id,
        status: OrderStatus.ENTREGUE,
      }),
    ).rejects.toThrow(InvalidTransitionError);

    await expect(
      orderRepo.updateOrderStatus({
        orderId: order.id,
        status: OrderStatus.AGENDADA,
      }),
    ).rejects.toThrow(ValidationError);
  });

  it("confirma agendamento e registra auditoria", async () => {
    const transport = await transportRepo.createTransportType({ name: "Carreta" });
    const customer = await customerRepo.createCustomer({
      name: "Cliente Agendamento",
      document: "12345678901235",
      authorizedTransportTypeIds: [transport.id],
    });
    const item = await itemRepo.createItem({
      sku: "SKU-SCH",
      name: "Item Agendamento",
      unit: "UN",
    });

    const created = await orderRepo.createOrder({
      customerId: customer.id,
      transportTypeId: transport.id,
      items: [{ itemId: item.id, quantity: 1 }],
    });

    await orderRepo.updateOrderStatus({
      orderId: created.id,
      status: OrderStatus.PLANEJADA,
    });

    const scheduled = await orderRepo.updateOrderSchedule({
      orderId: created.id,
      deliveryDate: "2026-08-01",
      windowStart: "09:00",
      windowEnd: "12:00",
      confirmed: true,
    });

    expect(scheduled.status).toBe(OrderStatus.AGENDADA);
    expect(scheduled.schedule?.confirmed).toBe(true);

    const events = await auditRepo.listAuditEvents(created.id);
    expect(events.some((event) => event.actionType === "SCHEDULE_CHANGED")).toBe(true);
    expect(events.some((event) => event.actionType === "STATUS_CHANGED")).toBe(true);
  });

  it("altera transporte e expõe endpoint via MSW", async () => {
    const truck = await transportRepo.createTransportType({ name: "Caminhão" });
    const trailer = await transportRepo.createTransportType({ name: "Bi-truck" });
    const customer = await customerRepo.createCustomer({
      name: "Cliente Transporte",
      document: "12345678901236",
      authorizedTransportTypeIds: [truck.id, trailer.id],
    });
    const item = await itemRepo.createItem({
      sku: "SKU-TR",
      name: "Item Transporte",
      unit: "UN",
    });

    const created = await orderRepo.createOrder({
      customerId: customer.id,
      transportTypeId: truck.id,
      items: [{ itemId: item.id, quantity: 2 }],
    });

    const viaApi = await ordersApi.updateTransport({
      orderId: created.id,
      transportTypeId: trailer.id,
    });

    expect(viaApi.transportTypeId).toBe(trailer.id);

    const events = await auditRepo.listAuditEvents(created.id);
    const transportEvent = events.find((event) => event.actionType === "TRANSPORT_CHANGED");
    expect(transportEvent?.previousState).toBe("Caminhão");
    expect(transportEvent?.newState).toBe("Bi-truck");
  });
});
