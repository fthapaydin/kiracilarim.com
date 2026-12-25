import apiClient from '@/lib/api-client';
import { ResultDto, unwrap } from '@/lib/java-api';

export type MaintenanceStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface MaintenanceRequest {
    id: number;
    title: string;
    description: string | null;
    status: MaintenanceStatus;
    landlordNote: string | null;
    photoUrl: string | null;
    createdAt: string;
}

const BASE = '/v1/maintenance';

export const maintenanceService = {
    list: async (tenantId: number) =>
        unwrap((await apiClient.get<ResultDto<MaintenanceRequest[]>>(BASE, { params: { tenantId } })).data),

    create: async (tenantId: number, input: { title: string; description: string; file: File | null }) => {
        const form = new FormData();
        form.append('title', input.title);
        if (input.description) form.append('description', input.description);
        if (input.file) form.append('file', input.file);
        unwrap((await apiClient.post<ResultDto<unknown>>(BASE, form, {
            params: { tenantId }, headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000,
        })).data);
    },

    cancel: async (id: number) => { unwrap((await apiClient.delete<ResultDto<unknown>>(`${BASE}/${id}`)).data); },

    answer: async (id: number, status: MaintenanceStatus, note: string) => {
        unwrap((await apiClient.put<ResultDto<unknown>>(`${BASE}/${id}`, { status, note })).data);
    },
};
