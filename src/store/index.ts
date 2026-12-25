import { configureStore } from "@reduxjs/toolkit";
import { SessionReplay } from "@session-replay/browser";
import { queryClient } from "../lib/queryClient";
import auth from "../features/auth";
import ui from "../features/ui";

// Nothing is kept in browser storage except the "signed in" marker (features/auth):
// the profile is fetched again on every page load.
export const store = configureStore({
    reducer: { auth, ui },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false
        }),
    devTools: import.meta.env.DEV
});

// Only a signed-in → signed-out transition ends a replay. A late response from
// an earlier login must never invalidate the current one (even in cookie mode).
let signedIn = store.getState().auth.isAuthenticated;
let identifiedUserId: string | null = null;
export let authGeneration = 0;

function resolveUserId(id: unknown): string | null {
    if (id === null || id === undefined) return null;
    const normalized = String(id).trim();
    if (!normalized || normalized === '0') return null;
    return normalized;
}

store.subscribe(() => {
    const { isAuthenticated, user } = store.getState().auth;
    if (isAuthenticated !== signedIn) {
        signedIn = isAuthenticated;
        authGeneration++;
        if (!isAuthenticated) {
            identifiedUserId = null;
            queryClient.clear();
            SessionReplay.reset();
            return;
        }
    }
    if (isAuthenticated) {
        const userId = resolveUserId(user?.id);
        if (userId && userId !== identifiedUserId) {
            identifiedUserId = userId;
            SessionReplay.identify(userId);
        }
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;