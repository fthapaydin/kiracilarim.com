import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer, PersistConfig } from 'redux-persist';
import { encryptTransform } from 'redux-persist-transform-encrypt';
import storage from 'redux-persist/lib/storage/session';
import { SessionReplay } from "@session-replay/browser";
import { queryClient } from "../lib/queryClient";
import app from "../features/app";
import auth from "../features/auth";
import ui from "../features/ui";

const encryptor = encryptTransform({
    secretKey: import.meta.env.VITE_APP_ENCRYPTION_KEY || 'modify-this-secret-key',
    onError: function (error) {
        console.error('An error occurred during encryption:', error);
    },
});

const reducers = combineReducers({
    app,
    auth,
    ui
});

export type RootReducerState = ReturnType<typeof reducers>;

const persistConfig: PersistConfig<RootReducerState> = {
    key: 'root',
    storage: storage,
    // Header title, toasts: per page view only. Persisting them left an old
    // page's title (e.g. "Abonelik") in the header after a reload.
    blacklist: ['ui'],
    transforms: [encryptor]
};

const persistedReducer = persistReducer<RootReducerState>(persistConfig, reducers);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false
        }),
    devTools: import.meta.env.DEV
});

// Only a signed-in → signed-out transition ends a replay. A late response from
// an earlier login must never invalidate the current one (even in cookie mode).
let signedIn = store.getState().auth.isAuthenticated;
export let authGeneration = 0;
store.subscribe(() => {
    const next = store.getState().auth.isAuthenticated;
    if (next === signedIn) return;
    signedIn = next;
    authGeneration++;
    if (!next) {
        queryClient.clear();
        SessionReplay.reset();
    }
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;