import { z } from "zod";
import { ValidationError } from "./errors";
import { OrderStatus } from "./types";
import type { Customer, Item, SalesOrder } from "./types";

export const customerSchema = z.object({
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  document: z.string().min(11, "Documento inválido"),
  email: z.string().email("E-mail inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  authorizedTransportTypeIds: z
    .array(z.string())
    .min(1, "Selecione ao menos um tipo de transporte autorizado"),
});

export const transportTypeSchema = z.object({
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  description: z.string().optional(),
  active: z.boolean().optional(),
});

export const itemSchema = z.object({
  sku: z.string().min(1, "SKU é obrigatório"),
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  description: z.string().optional(),
  unit: z.string().min(1, "Unidade é obrigatória"),
});

export const orderLineSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().positive("Quantidade deve ser maior que zero"),
});

export const createOrderSchema = z.object({
  customerId: z.string().min(1, "Cliente é obrigatório"),
  transportTypeId: z.string().min(1, "Tipo de transporte é obrigatório"),
  items: z.array(orderLineSchema).min(1, "Adicione ao menos um item"),
});

export const scheduleSchema = z
  .object({
    deliveryDate: z.string().min(1, "Data de entrega é obrigatória"),
    windowStart: z.string().min(1, "Início da janela é obrigatório"),
    windowEnd: z.string().min(1, "Fim da janela é obrigatório"),
    confirmed: z.boolean().optional(),
  })
  .refine((data) => data.windowStart < data.windowEnd, {
    message: "O fim da janela deve ser posterior ao início",
    path: ["windowEnd"],
  });

export function assertTransportAuthorizedForCustomer(
  customer: Customer,
  transportTypeId: string,
): void {
  if (!customer.authorizedTransportTypeIds.includes(transportTypeId)) {
    throw new ValidationError(
      "O tipo de transporte selecionado não está autorizado para este cliente.",
    );
  }
}

export function assertOrderItemsExist(
  orderItems: { itemId: string; quantity: number }[],
  catalogItems: Item[],
): void {
  for (const line of orderItems) {
    const item = catalogItems.find((i) => i.id === line.itemId);
    if (!item) {
      throw new ValidationError(`Item "${line.itemId}" não encontrado no catálogo.`);
    }
  }
}

export function assertStatusAllowsScheduling(status: OrderStatus): void {
  if (status !== OrderStatus.PLANEJADA && status !== OrderStatus.AGENDADA) {
    throw new ValidationError(
      "Agendamento disponível apenas para ordens nos status Planejada ou Agendada.",
    );
  }
}

export function assertManualStatusTransition(order: SalesOrder, target: OrderStatus): void {
  if (order.status === OrderStatus.PLANEJADA && target === OrderStatus.AGENDADA) {
    throw new ValidationError(
      "Para avançar para Agendada, confirme o agendamento na Central de Agendamento.",
    );
  }
}

export function assertStatusAllowsTransportChange(status: OrderStatus): void {
  if (status === OrderStatus.EM_TRANSPORTE || status === OrderStatus.ENTREGUE) {
    throw new ValidationError(
      "Não é possível alterar o transporte de ordens em transporte ou entregues.",
    );
  }
}
