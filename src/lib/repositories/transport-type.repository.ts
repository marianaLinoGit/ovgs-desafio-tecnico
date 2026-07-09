import { v4 as uuidv4 } from "uuid";
import { NotFoundError } from "@/domain/errors";
import type {
  CreateTransportTypeInput,
  TransportType,
  UpdateTransportTypeInput,
} from "@/domain/types";
import { getDb } from "@/lib/db/database";

function now(): string {
  return new Date().toISOString();
}

export async function listTransportTypes(): Promise<TransportType[]> {
  return getDb().transportTypes.orderBy("name").toArray();
}

export async function getTransportType(id: string): Promise<TransportType> {
  const type = await getDb().transportTypes.get(id);
  if (!type) throw new NotFoundError("Tipo de transporte", id);
  return type;
}

export async function createTransportType(
  input: CreateTransportTypeInput,
): Promise<TransportType> {
  const transportType: TransportType = {
    id: uuidv4(),
    name: input.name,
    description: input.description,
    active: input.active ?? true,
    createdAt: now(),
    updatedAt: now(),
  };

  await getDb().transportTypes.add(transportType);
  return transportType;
}

export async function updateTransportType(
  input: UpdateTransportTypeInput,
): Promise<TransportType> {
  const existing = await getTransportType(input.id);

  const updated: TransportType = {
    ...existing,
    name: input.name,
    description: input.description,
    active: input.active ?? existing.active,
    updatedAt: now(),
  };

  await getDb().transportTypes.put(updated);
  return updated;
}
