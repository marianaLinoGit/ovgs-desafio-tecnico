import { v4 as uuidv4 } from "uuid";
import { NotFoundError } from "@/domain/errors";
import type {
  CreateCustomerInput,
  Customer,
  UpdateCustomerInput,
} from "@/domain/types";
import { getDb } from "@/lib/db/database";

function now(): string {
  return new Date().toISOString();
}

export async function listCustomers(): Promise<Customer[]> {
  return getDb().customers.orderBy("name").toArray();
}

export async function getCustomer(id: string): Promise<Customer> {
  const customer = await getDb().customers.get(id);
  if (!customer) throw new NotFoundError("Cliente", id);
  return customer;
}

export async function createCustomer(input: CreateCustomerInput): Promise<Customer> {
  const customer: Customer = {
    id: uuidv4(),
    ...input,
    email: input.email || undefined,
    createdAt: now(),
    updatedAt: now(),
  };

  await getDb().customers.add(customer);
  return customer;
}

export async function updateCustomer(input: UpdateCustomerInput): Promise<Customer> {
  const existing = await getCustomer(input.id);

  const updated: Customer = {
    ...existing,
    ...input,
    email: input.email || undefined,
    updatedAt: now(),
  };

  await getDb().customers.put(updated);
  return updated;
}

export async function deleteCustomer(id: string): Promise<void> {
  const existing = await getCustomer(id);
  await getDb().customers.delete(existing.id);
}
