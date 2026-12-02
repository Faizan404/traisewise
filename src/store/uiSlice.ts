import { createSlice } from "@reduxjs/toolkit";

export interface UiState {
  sidebarOpen: boolean;
}

const uiSlice = createSlice({
  name: "ui",
  initialState: { sidebarOpen: false } as UiState,
  reducers: {
    sidebarToggled(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    sidebarClosed(state) {
      state.sidebarOpen = false;
    },
  },
});

export const { sidebarToggled, sidebarClosed } = uiSlice.actions;
export default uiSlice.reducer;
