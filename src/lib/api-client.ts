import axios from 'axios';
import { SessionReplay } from '@session-replay/browser';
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

// Response interceptor for error handling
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
        // Cookie mode: the short-lived access cookie expired; renew it once with the
        // refresh cookie and replay the request.
        if (AUTH_COOKIE_MODE && original && !original._retried && !/\/auth\/(refresh|login|register|google|logout)/.test(String(original.url || ''))
            && isSessionError(error.response?.status, error.response?.data)) {
            original._retried = true;
            try {
                await refreshCookieSession();
                return apiClient(original);
            } catch {
                // fall through to sign-out
            }
        }
        if (isSessionError(error.response?.status, error.response?.data)) {
            localStorage.removeItem('token');
            SessionReplay.reset();
            if (window.location.pathname !== '/login' && window.location.pathname !== '/landing') {
                window.location.href = '/landing';
            }
        }
        return Promise.reject(error);
    }
);

let refreshing: Promise<void> | null = null;

/** One refresh at a time; parallel 401s wait for the same call. */
function refreshCookieSession(): Promise<void> {
    if (!refreshing) {
        refreshing = apiClient.post('/auth/refresh', {})
            .then(() => undefined)
            .finally(() => { refreshing = null; });
    }
    return refreshing;
}

export default apiClient;
