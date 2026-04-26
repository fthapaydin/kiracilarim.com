import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UIState } from "./types";

const initialState: UIState & { toasts: { id: string; message: string; type: 'success' | 'error' }[] } = {
    headerTitle: "",
    showBackButton: false,
    isHeaderLoading: false,
    toasts: [],
};

const uiSlice = createSlice({
    name: "ui",
    initialState,
    reducers: {
        setHeaderTitle: (state, action: PayloadAction<string>) => {
            state.headerTitle = action.payload;
        },
        setShowBackButton: (state, action: PayloadAction<boolean>) => {
            state.showBackButton = action.payload;
        },
        resetHeader: (state) => {
            state.headerTitle = "";
            state.showBackButton = false;
            state.isHeaderLoading = false;
        },
        setHeaderLoading: (state, action: PayloadAction<boolean>) => {
            state.isHeaderLoading = action.payload;
        },
        addToast: (state, action: PayloadAction<{ id: string; message: string; type: 'success' | 'error' }>) => {
            state.toasts.push(action.payload);
        },
        removeToast: (state, action: PayloadAction<string>) => {
            state.toasts = state.toasts.filter(t => t.id !== action.payload);
        }
    },
});

export const { setHeaderTitle, setShowBackButton, resetHeader, setHeaderLoading, addToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;
