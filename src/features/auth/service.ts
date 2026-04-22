import apiClient from "../../lib/api-client";
import { User } from "./types";

export interface LoginResponse {
    user: User;
    token: string;
}

export const authService = {
    login: async (email: string, password: string) => {
        const response = await apiClient.post<LoginResponse>('/login', {
            email,
            password,
        });
        return response.data;
    },

    register: async (data: any) => {
        const response = await apiClient.post<LoginResponse>('/register', data);
        return response.data;
    },

    forgotPassword: async (email: string) => {
        const response = await apiClient.post('/forgot-password', { email });
        return response.data;
    },

    resetPassword: async (data: any) => {
        const response = await apiClient.post('/reset-password', data);
        return response.data;
    },

    logout: async () => {
        await apiClient.post('/logout');
    },

    getUser: async () => {
        const response = await apiClient.get<{ user: User }>('/user');
        return response.data.user;
    }
};
