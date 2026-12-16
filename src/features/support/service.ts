import apiClient from '@/lib/api-client';
import { ResultDto, unwrap } from '@/lib/java-api';
import {
    SupportResponse,
    SingleTicketResponse,
    CreateTicketParams,
    Ticket,
    TicketMessage,
    TicketStatus,
} from './types';

/** Java: TicketMessageDto (dto/admin/ticket/TicketMessageDto.java) */
interface JavaTicketMessage {
    id: number;
    ticketId?: number | null;
    user?: { id: number; name: string; surname: string } | null;
    message: string;
    isAdminReply?: boolean | null;
    createdAt: string;
}

/** Java: TicketDto (dto/admin/ticket/TicketDto.java) */
interface JavaTicket {
    id: number;
    ticketNumber: string;
    user?: { id: number } | null;
    category: string;
    subject: string;
    status: TicketStatus;
    lastReplyAt?: string | null;
    createdAt: string;
    updatedAt?: string | null;
    messages?: JavaTicketMessage[] | null;
}

const STATUS: Record<string, { label: string; color: string }> = {
    open: { label: 'Açık', color: 'blue' },
    in_progress: { label: 'İşlemde', color: 'orange' },
    answered: { label: 'Yanıtlandı', color: 'green' },
    closed: { label: 'Kapalı', color: 'gray' },
};

const toWebMessage = (m: JavaTicketMessage, ticketId: number): TicketMessage => ({
    id: m.id,
    ticket_id: m.ticketId ?? ticketId,
    user_id: m.user?.id ?? 0,
    message: m.message,
    is_admin_reply: !!m.isAdminReply,
    created_at: m.createdAt,
    updated_at: m.createdAt,
    user: m.user ? { id: m.user.id, name: m.user.name, surname: m.user.surname } : undefined,
});

const toWebTicket = (t: JavaTicket, messages?: JavaTicketMessage[]): Ticket => {
    const status = STATUS[t.status] ?? { label: t.status, color: 'gray' };
    const msgs = messages ?? t.messages ?? undefined;
    return {
        id: t.id,
        ticket_number: t.ticketNumber,
        user_id: t.user?.id ?? 0,
        category: t.category,
        subject: t.subject,
        status: t.status,
        status_label: status.label,
        status_color: status.color,
        // The Java API has no ticket priority.
        priority: 'normal',
        priority_label: 'Normal',
        priority_color: 'gray',
        last_reply_at: t.lastReplyAt ?? t.updatedAt ?? t.createdAt,
        created_at: t.createdAt,
        updated_at: t.updatedAt ?? t.createdAt,
        messages: msgs ? msgs.map(m => toWebMessage(m, t.id)) : undefined,
    };
};

const single = (ticket: Ticket, message?: string | null): SingleTicketResponse => ({
    success: true,
    message: message ?? '',
    data: ticket,
});

export const supportService = {
    /** The Java API returns every ticket at once (newest first). */
    getTickets: async (_page = 1): Promise<SupportResponse> => {
        const response = await apiClient.get<ResultDto<JavaTicket[]>>('/v1/user/tickets');
        const tickets = (unwrap(response.data) ?? []).map(t => toWebTicket(t));
        return {
            success: true,
            message: response.data.message ?? '',
            payload: tickets,
            pagination: {
                total: tickets.length,
                count: tickets.length,
                per_page: tickets.length,
                current_page: 1,
                total_pages: 1,
            },
        };
    },

    getTicketById: async (id: number): Promise<SingleTicketResponse> => {
        const [ticketRes, messagesRes] = await Promise.all([
            apiClient.get<ResultDto<JavaTicket>>(`/v1/user/tickets/${id}`),
            apiClient.get<ResultDto<JavaTicketMessage[]>>(`/v1/user/tickets/${id}/messages`),
        ]);
        const ticket = unwrap(ticketRes.data);
        const messages = unwrap(messagesRes.data) ?? [];
        return single(toWebTicket(ticket, messages), ticketRes.data.message);
    },

    createTicket: async (params: CreateTicketParams): Promise<SingleTicketResponse> => {
        const response = await apiClient.post<ResultDto<JavaTicket>>('/v1/user/tickets', {
            category: params.category,
            subject: params.subject,
            message: params.message,
        });
        return single(toWebTicket(unwrap(response.data)), response.data.message);
    },

    replyTicket: async (id: number, message: string): Promise<SingleTicketResponse> => {
        const response = await apiClient.post<ResultDto<JavaTicketMessage>>(`/v1/user/tickets/${id}/reply`, { message });
        unwrap(response.data);
        // The reply endpoint returns the message; give the page the fresh ticket.
        return supportService.getTicketById(id);
    },

    closeTicket: async (id: number): Promise<SingleTicketResponse> => {
        const response = await apiClient.put<ResultDto<JavaTicket>>(`/v1/user/tickets/${id}/close`);
        return single(toWebTicket(unwrap(response.data)), response.data.message);
    }
};
