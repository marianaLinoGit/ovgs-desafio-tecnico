import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  CreateCustomerInput,
  Customer,
  UpdateCustomerInput,
} from "@/domain/types";
import { simulateApi } from "@/lib/api/client";
import { customersApi } from "@/lib/api/services";

interface CustomersState {
  items: Customer[];
  loading: boolean;
  error: string | null;
}

const initialState: CustomersState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchCustomers = createAsyncThunk("customers/fetchAll", async () =>
  simulateApi(() => customersApi.list()),
);

export const createCustomer = createAsyncThunk(
  "customers/create",
  async (input: CreateCustomerInput) => simulateApi(() => customersApi.create(input)),
);

export const updateCustomer = createAsyncThunk(
  "customers/update",
  async (input: UpdateCustomerInput) => simulateApi(() => customersApi.update(input)),
);

const customersSlice = createSlice({
  name: "customers",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Erro ao carregar clientes";
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.items.sort((a, b) => a.name.localeCompare(b.name));
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        const index = state.items.findIndex((c) => c.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
      });
  },
});

export default customersSlice.reducer;
