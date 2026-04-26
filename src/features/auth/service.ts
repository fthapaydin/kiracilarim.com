import apiClient from "../../lib/api-client";
import { User } from "./types";

export interface LoginResponse {
    user: User;
    token: string;
}

export interface RegisterData {
    name: string;
    surname: string;
    email: string;
    phone?: string;
    password?: string;
    password_confirmation?: string;
}

export interface ResetPasswordData {
    email: string;
    verification_code: string;
    password?: string;
    password_confirmation?: string;
}

export const authService = {
    login: async (email: string, password: string) => {
        const response = await apiClient.post<LoginResponse>('/login', {
            email,
            password,
        });
        return response.data;
    },

    register: async (data: RegisterData) => {
        const response = await apiClient.post<LoginResponse>('/register', data);
        return response.data;
    },

    forgotPassword: async (email: string) => {
        const response = await apiClient.post('/forgot-password', { email });
        return response.data;
    },

    resetPassword: async (data: ResetPasswordData) => {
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
