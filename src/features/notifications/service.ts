import apiClient from "../../lib/api-client";
import { NotificationsResponse } from "./types";

export const notificationService = {
    getNotifications: async (page: number = 1) => {
        const response = await apiClient.get<NotificationsResponse>('/user/notifications', {
            params: { page }
        });
        return response.data.payload;
    },

    markAsRead: async (id: number) => {
        const response = await apiClient.put(`/user/notifications/${id}/read`);
        return response.data;
    },

    markAllAsRead: async () => {
        const response = await apiClient.put('/user/notifications/read-all');
        return response.data;
    }
};
