import { describe, expect, it } from "vitest";
import {
  assertManualStatusTransition,
  assertTransportAuthorizedForCustomer,
  createOrderSchema,
} from "@/domain/validators";
import { ValidationError } from "@/domain/errors";
import { OrderStatus, type Customer, type SalesOrder } from "@/domain/types";

describe("validators", () => {
  it("valida payload mínimo de criação de ordem", () => {
    const result = createOrderSchema.safeParse({
      customerId: "cliente-1",
      transportTypeId: "transporte-1",
      items: [{ itemId: "item-1", quantity: 2 }],
    });

    expect(result.success).toBe(true);
  });

  it("rejeita ordem sem itens", () => {
    const result = createOrderSchema.safeParse({
      customerId: "cliente-1",
      transportTypeId: "transporte-1",
      items: [],
    });

    expect(result.success).toBe(false);
  });

  it("garante transporte autorizado para o cliente", () => {
    const customer: Customer = {
      id: "c1",
      name: "Cliente",
      document: "12345678901",
      authorizedTransportTypeIds: ["t1"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    expect(() => assertTransportAuthorizedForCustomer(customer, "t1")).not.toThrow();
    expect(() => assertTransportAuthorizedForCustomer(customer, "t2")).toThrow(
      ValidationError,
    );
  });

  it("impede avanço manual para agendada sem confirmação de agendamento", () => {
    const order: SalesOrder = {
      id: "o1",
      code: "OV-1",
      customerId: "c1",
      transportTypeId: "t1",
      status: OrderStatus.PLANEJADA,
      items: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    expect(() =>
      assertManualStatusTransition(order, OrderStatus.AGENDADA),
    ).toThrow(ValidationError);
  });
});
