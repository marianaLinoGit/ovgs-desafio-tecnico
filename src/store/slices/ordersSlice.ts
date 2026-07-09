import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  CreateOrderInput,
  OrderFilters,
  OrderStatus,
  SalesOrder,
  UpdateOrderScheduleInput,
  UpdateOrderStatusInput,
  UpdateOrderTransportInput,
} from "@/domain/types";
import { simulateApi } from "@/lib/api/client";
import { ordersApi } from "@/lib/api/services";

interface OrdersState {
  items: SalesOrder[];
  selected: SalesOrder | null;
  stats: Record<OrderStatus, number> | null;
  filters: OrderFilters;
  loading: boolean;
  error: string | null;
}

const initialState: OrdersState = {
  items: [],
  selected: null,
  stats: null,
  filters: {},
  loading: false,
  error: null,
};

export const fetchOrders = createAsyncThunk(
  "orders/fetchAll",
  async (filters?: OrderFilters) => simulateApi(() => ordersApi.list(filters)),
);

export const fetchOrderById = createAsyncThunk(
  "orders/fetchById",
  async (id: string) => simulateApi(() => ordersApi.getById(id)),
);

export const fetchOrderStats = createAsyncThunk("orders/fetchStats", async () =>
  simulateApi(() => ordersApi.stats()),
);

export const fetchSchedulableOrders = createAsyncThunk(
  "orders/fetchSchedulable",
  async () => simulateApi(() => ordersApi.listSchedulable()),
);

export const createOrder = createAsyncThunk(
  "orders/create",
  async (input: CreateOrderInput) => simulateApi(() => ordersApi.create(input)),
);

export const updateOrderStatus = createAsyncThunk(
  "orders/updateStatus",
  async (input: UpdateOrderStatusInput) =>
    simulateApi(() => ordersApi.updateStatus(input)),
);

export const updateOrderSchedule = createAsyncThunk(
  "orders/updateSchedule",
  async (input: UpdateOrderScheduleInput) =>
    simulateApi(() => ordersApi.updateSchedule(input)),
);

export const updateOrderTransport = createAsyncThunk(
  "orders/updateTransport",
  async (input: UpdateOrderTransportInput) =>
    simulateApi(() => ordersApi.updateTransport(input)),
);

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<OrderFilters>) {
      state.filters = action.payload;
    },
    clearSelected(state) {
      state.selected = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Erro ao carregar ordens";
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.selected = action.payload;
      })
      .addCase(fetchOrderStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      .addCase(fetchSchedulableOrders.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex((o) => o.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
        if (state.selected?.id === action.payload.id) state.selected = action.payload;
      })
      .addCase(updateOrderSchedule.fulfilled, (state, action) => {
        const index = state.items.findIndex((o) => o.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
        if (state.selected?.id === action.payload.id) state.selected = action.payload;
      })
      .addCase(updateOrderTransport.fulfilled, (state, action) => {
        const index = state.items.findIndex((o) => o.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
        if (state.selected?.id === action.payload.id) state.selected = action.payload;
      });
  },
});

export const { setFilters, clearSelected } = ordersSlice.actions;
export default ordersSlice.reducer;
