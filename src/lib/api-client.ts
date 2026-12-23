import axios from 'axios';
import { store, authGeneration } from '../store';
import { logout } from '../features/auth';
import { AUTH_COOKIE_MODE, COOKIE_MARKER } from './auth-mode';

// Java API (kira-takip-java-api). Every endpoint lives under /api.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.kira.fatalsoft.com.tr/api';

const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    withCredentials: AUTH_COOKIE_MODE,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(AUTH_COOKIE_MODE ? { 'X-Auth-Mode': 'cookie' } : {}),
    },
});

// Request interceptor for auth token
apiClient.interceptors.request.use(
    (config) => {
        Object.assign(config, { authGeneration, cookieVersion });
        const token = localStorage.getItem('token');
        // A token saved before the switch to cookies keeps working until it expires.
        if (token && token !== COOKIE_MARKER) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * The Java API answers a missing, expired or invalid token with a bare 403
 * from Spring Security (no JSON body). A 403 for a business rule ("you can't
 * edit this tenant") always carries a ResultDto body with a message, so only
 * the bare one ends the session.
 */
const isSessionError = (status?: number, data?: any) =>
    status === 401 || (status === 403 && !(data && typeof data === 'object' && data.message));

// The refresh request itself must never trigger another refresh or logout.
const authEndpoint = /\/auth\/(refresh|login|register|google|logout)(?:[/?]|$)/;
let cookieVersion = 0;
let refreshing: { generation: number; request: Promise<void> } | undefined;

function refreshCookieSession(generation: number): Promise<void> {
    if (refreshing?.generation === generation) return refreshing.request;
    const request = apiClient.post('/auth/refresh', {})
        .then(() => { if (generation === authGeneration) cookieVersion++; })
        .finally(() => {
            if (refreshing?.request === request) refreshing = undefined;
        });
    refreshing = { generation, request };
    return request;
}

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        // Axios' own messages ("Network Error", "Request failed with status code 500")
        // are English and screens may show error.message, so replace them here.
        if (error && typeof error === 'object') {
            error.message = error.response
                ? 'İşlem gerçekleştirilemedi. Lütfen tekrar deneyin.'
                : 'Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin.';
        }
        const original = error.config;
        if (!original || authEndpoint.test(original.url || '') ||
            !isSessionError(error.response?.status, error.response?.data) ||
            original.authGeneration !== authGeneration || !store.getState().auth.isAuthenticated) {
            throw error;
        }
        if (AUTH_COOKIE_MODE && !original._retried) {
            original._retried = true;
            try {
                // A delayed 401 may belong to the cookie we already replaced.
                if (original.cookieVersion === cookieVersion) {
                    await refreshCookieSession(original.authGeneration);
                }
                if (original.authGeneration === authGeneration) return apiClient(original);
            } catch {
                // The first waiter signs out. Other waiters now have a stale generation.
            }
        }
        if (original.authGeneration === authGeneration) store.dispatch(logout());
        throw error;
    }
);

export default apiClient;
