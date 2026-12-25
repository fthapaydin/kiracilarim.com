import apiClient from '@/lib/api-client';
import { ResultDto, unwrap } from '@/lib/java-api';

/** The user's own IBAN: tenants linked to their records see it, reminders include it. */
export const ibanService = {
    get: async () => unwrap((await apiClient.get<ResultDto<{ iban: string | null }>>('/user/iban')).data).iban ?? '',
    save: async (iban: string) => unwrap((await apiClient.put<ResultDto<{ iban: string | null }>>('/user/iban', { iban })).data).iban ?? '',
};

/** TR33 0006 1005 ... */
export const formatIban = (value: string) =>
    value.replace(/[^0-9a-z]/gi, '').toUpperCase().slice(0, 26).replace(/(.{4})(?=.)/g, '$1 ');
