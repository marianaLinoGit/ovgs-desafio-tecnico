import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UiState {
  sidebarOpen: boolean;
  globalMessage: string | null;
  globalMessageType: "success" | "error" | "info";
}

const initialState: UiState = {
  sidebarOpen: true,
  globalMessage: null,
  globalMessageType: "info",
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    showMessage(
      state,
      action: PayloadAction<{ message: string; type?: UiState["globalMessageType"] }>,
    ) {
      state.globalMessage = action.payload.message;
      state.globalMessageType = action.payload.type ?? "info";
    },
    clearMessage(state) {
      state.globalMessage = null;
    },
  },
});

export const { toggleSidebar, showMessage, clearMessage } = uiSlice.actions;
export default uiSlice.reducer;
