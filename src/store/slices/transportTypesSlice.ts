import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  CreateTransportTypeInput,
  TransportType,
  UpdateTransportTypeInput,
} from "@/domain/types";
import { simulateApi } from "@/lib/api/client";
import { transportTypesApi } from "@/lib/api/services";

interface TransportTypesState {
  items: TransportType[];
  loading: boolean;
  error: string | null;
}

const initialState: TransportTypesState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchTransportTypes = createAsyncThunk(
  "transportTypes/fetchAll",
  async () => simulateApi(() => transportTypesApi.list()),
);

export const createTransportType = createAsyncThunk(
  "transportTypes/create",
  async (input: CreateTransportTypeInput) =>
    simulateApi(() => transportTypesApi.create(input)),
);

export const updateTransportType = createAsyncThunk(
  "transportTypes/update",
  async (input: UpdateTransportTypeInput) =>
    simulateApi(() => transportTypesApi.update(input)),
);

const transportTypesSlice = createSlice({
  name: "transportTypes",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransportTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransportTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTransportTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Erro ao carregar tipos de transporte";
      })
      .addCase(createTransportType.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.items.sort((a, b) => a.name.localeCompare(b.name));
      })
      .addCase(updateTransportType.fulfilled, (state, action) => {
        const index = state.items.findIndex((t) => t.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
      });
  },
});

export default transportTypesSlice.reducer;
