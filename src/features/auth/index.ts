import { AUTH_COOKIE_MODE, COOKIE_MARKER } from '@/lib/auth-mode';
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { SessionReplay } from "@session-replay/browser";
import { AppConfig, AuthState, User } from "./types";

const initialState: AuthState = {
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
    loading: false,
    error: null,
    config: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setAuthStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        setConfig: (state, action: PayloadAction<AppConfig>) => {
            state.config = action.payload;
        },
        setAuthSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload.user;
            const token = AUTH_COOKIE_MODE ? COOKIE_MARKER : action.payload.token;
            state.token = token;
            state.error = null;
            localStorage.setItem('token', token);
        },
        setAuthFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.isAuthenticated = false;
            state.user = null;
            state.token = null;
            state.error = action.payload;
            localStorage.removeItem('token');
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
            localStorage.removeItem('token');
            SessionReplay.reset();
        },
        updateUser: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
        },
        updateToken: (state, action: PayloadAction<string>) => {
            if (AUTH_COOKIE_MODE || !action.payload) return;
            state.token = action.payload;
            localStorage.setItem('token', action.payload);
        }
    },
});

export const {
    setAuthStart,
    setAuthSuccess,
    setAuthFailure,
    logout,
    updateUser,
    updateToken,
    setConfig,
} = authSlice.actions;

export default authSlice.reducer;
