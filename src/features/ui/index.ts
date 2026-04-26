import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UIState } from "./types";

const initialState: UIState = {
    headerTitle: "",
    showBackButton: false,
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
        }
    },
});

export const { setHeaderTitle, setShowBackButton, resetHeader } = uiSlice.actions;
export default uiSlice.reducer;
