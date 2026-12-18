import axios from 'axios';
import { SessionReplay } from '@session-replay/browser';

// Java API (kira-takip-java-api). Every endpoint lives under /api.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.kira.fatalsoft.com.tr/api';

const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request interceptor for auth token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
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

export default apiClient;
