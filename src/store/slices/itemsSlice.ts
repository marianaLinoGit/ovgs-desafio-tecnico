import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { CreateItemInput, Item } from "@/domain/types";
import { simulateApi } from "@/lib/api/client";
import { itemsApi } from "@/lib/api/services";

interface ItemsState {
  items: Item[];
  loading: boolean;
  error: string | null;
}

const initialState: ItemsState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchItems = createAsyncThunk("items/fetchAll", async () =>
  simulateApi(() => itemsApi.list()),
);

export const createItem = createAsyncThunk(
  "items/create",
  async (input: CreateItemInput) => simulateApi(() => itemsApi.create(input)),
);

const itemsSlice = createSlice({
  name: "items",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Erro ao carregar itens";
      })
      .addCase(createItem.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.items.sort((a, b) => a.sku.localeCompare(b.sku));
      });
  },
});

export default itemsSlice.reducer;
