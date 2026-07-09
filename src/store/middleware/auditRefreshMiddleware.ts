import type { Middleware } from "@reduxjs/toolkit";
import { fetchAuditEvents } from "../slices/auditSlice";
import {
  createOrder,
  updateOrderSchedule,
  updateOrderStatus,
  updateOrderTransport,
} from "../slices/ordersSlice";

const MUTATIONS = [
  createOrder.fulfilled.type,
  updateOrderStatus.fulfilled.type,
  updateOrderSchedule.fulfilled.type,
  updateOrderTransport.fulfilled.type,
];

export const auditRefreshMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);

  if (
    typeof action === "object" &&
    action !== null &&
    "type" in action &&
    typeof action.type === "string" &&
    MUTATIONS.includes(action.type)
  ) {
    void store.dispatch(fetchAuditEvents() as never);
  }

  return result;
};
