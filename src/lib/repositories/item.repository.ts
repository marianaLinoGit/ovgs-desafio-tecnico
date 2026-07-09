import { v4 as uuidv4 } from "uuid";
import { NotFoundError } from "@/domain/errors";
import type { CreateItemInput, Item } from "@/domain/types";
import { getDb } from "@/lib/db/database";

function now(): string {
  return new Date().toISOString();
}

export async function listItems(): Promise<Item[]> {
  return getDb().items.orderBy("sku").toArray();
}

export async function getItem(id: string): Promise<Item> {
  const item = await getDb().items.get(id);
  if (!item) throw new NotFoundError("Item", id);
  return item;
}

export async function getItemBySku(sku: string): Promise<Item | undefined> {
  return getDb().items.where("sku").equals(sku).first();
}

export async function createItem(input: CreateItemInput): Promise<Item> {
  const existing = await getItemBySku(input.sku);
  if (existing) {
    throw new Error(`SKU "${input.sku}" já cadastrado.`);
  }

  const item: Item = {
    id: uuidv4(),
    ...input,
    createdAt: now(),
  };

  await getDb().items.add(item);
  return item;
}
