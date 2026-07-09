import { describe, expect, it } from "vitest";
import {
  assertValidTransition,
  canTransition,
  getAvailableNextStatuses,
  getNextStatuses,
} from "@/domain/order-state-machine";
import { InvalidTransitionError } from "@/domain/errors";
import { OrderStatus, type SalesOrder } from "@/domain/types";

const baseOrder: SalesOrder = {
  id: "1",
  code: "OV-TEST",
  customerId: "c1",
  transportTypeId: "t1",
  status: OrderStatus.PLANEJADA,
  items: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("order-state-machine", () => {
  it("permite transições válidas na sequência operacional", () => {
    expect(canTransition(OrderStatus.CRIADA, OrderStatus.PLANEJADA)).toBe(true);
    expect(canTransition(OrderStatus.PLANEJADA, OrderStatus.AGENDADA)).toBe(true);
    expect(canTransition(OrderStatus.AGENDADA, OrderStatus.EM_TRANSPORTE)).toBe(true);
    expect(canTransition(OrderStatus.EM_TRANSPORTE, OrderStatus.ENTREGUE)).toBe(true);
  });

  it("rejeita transições inválidas", () => {
    expect(canTransition(OrderStatus.CRIADA, OrderStatus.ENTREGUE)).toBe(false);
    expect(canTransition(OrderStatus.ENTREGUE, OrderStatus.CRIADA)).toBe(false);

    expect(() =>
      assertValidTransition(OrderStatus.CRIADA, OrderStatus.EM_TRANSPORTE),
    ).toThrow(InvalidTransitionError);
  });

  it("remove AGENDADA das opções manuais quando ordem está planejada", () => {
    expect(getNextStatuses(OrderStatus.PLANEJADA)).toEqual([OrderStatus.AGENDADA]);
    expect(getAvailableNextStatuses(baseOrder)).toEqual([]);
  });

  it("retorna os próximos status permitidos", () => {
    expect(getNextStatuses(OrderStatus.CRIADA)).toEqual([OrderStatus.PLANEJADA]);
    expect(getNextStatuses(OrderStatus.ENTREGUE)).toEqual([]);
  });
});
