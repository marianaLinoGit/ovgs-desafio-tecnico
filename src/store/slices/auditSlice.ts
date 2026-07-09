import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { AuditEvent } from "@/domain/types";
import { simulateApi } from "@/lib/api/client";
import { auditApi } from "@/lib/api/services";

interface AuditState {
  events: AuditEvent[];
  loading: boolean;
  error: string | null;
}

const initialState: AuditState = {
  events: [],
  loading: false,
  error: null,
};

export const fetchAuditEvents = createAsyncThunk(
  "audit/fetchAll",
  async (entityId?: string) => simulateApi(() => auditApi.list(entityId)),
);

const auditSlice = createSlice({
  name: "audit",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuditEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuditEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.events = action.payload;
      })
      .addCase(fetchAuditEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Erro ao carregar auditoria";
      });
  },
});

export default auditSlice.reducer;
