export type TicketStatus = 'open' | 'in_progress' | 'closed' | 'answered' | 'customer-reply';
export type TicketPriority = 'low' | 'normal' | 'high' | 'critical';

export interface TicketUser {
    id: number;
    name: string;
    surname: string;
}

export interface TicketMessage {
    id: number;
    ticket_id: number;
    user_id: number;
    message: string;
    is_admin_reply: boolean;
    created_at: string;
    updated_at: string;
    user?: TicketUser;
}

export interface Ticket {
    id: number;
    ticket_number: string;
    user_id: number;
    category: string;
    subject: string;
    status: TicketStatus;
    status_label: string;
    status_color: string;
    priority: TicketPriority;
    priority_label: string;
    priority_color: string;
    last_reply_at: string;
    created_at: string;
    updated_at: string;
    messages?: TicketMessage[];
}

export interface CreateTicketParams {
    category: string;
    subject: string;
    message: string;
    priority?: TicketPriority;
}

export interface SupportResponse {
    success: boolean;
    message: string;
    payload: Ticket[];
    pagination: {
        total: number;
        count: number;
        per_page: number;
        current_page: number;
        total_pages: number;
    };
}

export interface SingleTicketResponse {
    success: boolean;
    message: string;
    data: Ticket;
}
