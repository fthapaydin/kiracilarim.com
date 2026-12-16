import apiClient from "../../lib/api-client";
import { JavaPage, ResultDto, unwrap } from "../../lib/java-api";
import { Notification } from "./types";

/** Java: NotificationDto (dto/admin/notification/NotificationDto.java) */
interface JavaNotification {
    id: number;
    notificationType?: string | null;
    notificationCategory?: string | null;
    title: string;
    message: string;
    sentAt?: string | null;
    isRead?: boolean | null;
    metadata?: Record<string, unknown> | null;
    createdAt: string;
}

/** The notifications page loads 15 at a time and stops on a shorter page. */
const PAGE_SIZE = 15;

const toWebNotification = (n: JavaNotification): Notification => {
    const meta = n.metadata ?? {};
    const tenantId = Number(meta.tenant_id ?? meta.tenantId ?? 0);
    return {
        id: n.id,
        type: n.notificationType ?? String(meta.type ?? ''),
        category: n.notificationCategory ?? String(meta.category ?? 'system'),
        title: n.title,
        message: n.message,
        sent_at: n.sentAt ?? n.createdAt,
        deep_link: typeof meta.deep_link === 'string' ? meta.deep_link : undefined,
        tenant: tenantId
            ? { id: tenantId, name: '', surname: '', full_name: String(meta.tenant_name ?? '') }
            : undefined,
        created_at: n.createdAt,
        is_read: !!n.isRead,
    };
};

export const notificationService = {
    /** `page` starts at 1 (the Java API counts from 0). */
    getNotifications: async (page: number = 1): Promise<Notification[]> => {
        const response = await apiClient.get<ResultDto<JavaPage<JavaNotification>>>('/v1/user/notifications', {
            params: { page: Math.max(0, page - 1), size: PAGE_SIZE }
        });
        return (unwrap(response.data)?.content ?? []).map(toWebNotification);
    },

    markAsRead: async (id: number) => {
        const response = await apiClient.put<ResultDto<void>>(`/v1/user/notifications/${id}/read`);
        unwrap(response.data);
        return response.data;
    },

    markAllAsRead: async () => {
        const response = await apiClient.put<ResultDto<void>>('/v1/user/notifications/read-all');
        unwrap(response.data);
        return response.data;
    }
};
