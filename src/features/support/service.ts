import apiClient from '@/lib/api-client';
import { 
    SupportResponse, 
    SingleTicketResponse, 
    CreateTicketParams,
    Ticket
} from './types';

export const supportService = {
    getTickets: async (page = 1): Promise<SupportResponse> => {
        const response = await apiClient.get<SupportResponse>(`/user/tickets?page=${page}`);
        return response.data;
    },

    getTicketById: async (id: number): Promise<SingleTicketResponse> => {
        const response = await apiClient.get<SingleTicketResponse>(`/user/tickets/${id}`);
        return response.data;
    },

    createTicket: async (params: CreateTicketParams): Promise<SingleTicketResponse> => {
        const response = await apiClient.post<SingleTicketResponse>('/user/tickets', params);
        return response.data;
    },

    replyTicket: async (id: number, message: string): Promise<SingleTicketResponse> => {
        const response = await apiClient.post<SingleTicketResponse>(`/user/tickets/${id}/reply`, { message });
        return response.data;
    },

    closeTicket: async (id: number): Promise<SingleTicketResponse> => {
        const response = await apiClient.put<SingleTicketResponse>(`/user/tickets/${id}/close`);
        return response.data;
    }
};
