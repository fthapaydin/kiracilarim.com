// Spec: docs/specs/panel-mulk-gider-aidat.md §4.1, §6
import apiClient from '@/lib/api-client';
import { JavaApartment, JavaProperty, ResultDto, unwrap } from '@/lib/java-api';

export type Property = JavaProperty;
export type Apartment = JavaApartment;

export interface PropertyInput { name: string; address?: string | null }
export interface ApartmentInput { propertyId: number; doorNumber: string; floor?: string; roomCount?: string }

/** The API needs floor and roomCount; an empty field is sent as "-". */
const orDash = (v?: string) => (v && v.trim() ? v.trim() : '-');

export const propertyService = {
    getProperties: async (): Promise<Property[]> =>
        unwrap((await apiClient.get<ResultDto<Property[]>>('/v1/property')).data) ?? [],

    getApartments: async (): Promise<Apartment[]> =>
        unwrap((await apiClient.get<ResultDto<Apartment[]>>('/v1/apartment')).data) ?? [],

    createProperty: async (input: PropertyInput) =>
        unwrap((await apiClient.post<ResultDto<Property>>('/v1/property', {
            name: input.name.trim(), address: input.address?.trim() || null,
        })).data),

    updateProperty: async (id: number, input: PropertyInput) =>
        unwrap((await apiClient.put<ResultDto<Property>>(`/v1/property/${id}`, {
            name: input.name.trim(), address: input.address?.trim() || null,
        })).data),

    /** Permanent in the API; fails (409) while a tenant lives in one of its apartments. */
    deleteProperty: async (id: number) => {
        const r = await apiClient.delete<ResultDto<void>>(`/v1/property/${id}`);
        unwrap(r.data);
    },

    createApartment: async (input: ApartmentInput) =>
        unwrap((await apiClient.post<ResultDto<Apartment>>('/v1/apartment', {
            propertyId: input.propertyId,
            doorNumber: input.doorNumber.trim(),
            floor: orDash(input.floor),
            roomCount: orDash(input.roomCount),
        })).data),

    updateApartment: async (id: number, input: Omit<ApartmentInput, 'propertyId'>) =>
        unwrap((await apiClient.put<ResultDto<Apartment>>(`/v1/apartment/${id}`, {
            doorNumber: input.doorNumber.trim(),
            floor: orDash(input.floor),
            roomCount: orDash(input.roomCount),
        })).data),

    /** Permanent in the API; fails (409) while a tenant lives there. */
    deleteApartment: async (id: number) => {
        const r = await apiClient.delete<ResultDto<void>>(`/v1/apartment/${id}`);
        unwrap(r.data);
    },
};

/** "-" is how the API stores an empty floor / room field. */
export const shown = (v?: string | null) => (v && v !== '-' ? v : '');
