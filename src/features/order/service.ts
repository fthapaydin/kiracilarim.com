import apiClient from '@/lib/api-client';
import { JavaSubscriptionPlan, ResultDto, toWebPlan, unwrap } from '@/lib/java-api';
import { PaymentInfo, Order, OrdersResponse } from './types';

/** Java: PaymentInfoDto (dto/payment/PaymentInfoDto.java) */
interface JavaPaymentInfo {
    recipientName: string;
    recipientSurname: string;
    accountHolder: string;
    iban: string;
    bankName: string;
    ibanFormatted: string;
}

/** Java: OrderDto (dto/admin/order/OrderDto.java) */
interface JavaOrder {
    id: number;
    subscriptionPlan?: JavaSubscriptionPlan | null;
    orderNumber: string;
    status: Order['status'];
    paidAt?: string | null;
    fileUrl?: string | null;
    note?: string | null;
    price?: number | null;
    createdAt: string;
    updatedAt?: string | null;
}

const STATUS: Record<Order['status'], { label: string; color: string }> = {
    pending: { label: 'Onay Bekliyor', color: 'yellow' },
    processing: { label: 'İşleniyor', color: 'blue' },
    completed: { label: 'Tamamlandı', color: 'green' },
    failed: { label: 'Başarısız', color: 'red' },
    cancelled: { label: 'İptal Edildi', color: 'gray' },
};

const toWebOrder = (o: JavaOrder): Order => {
    const plan = o.subscriptionPlan ? toWebPlan(o.subscriptionPlan) : null;
    const status = STATUS[o.status] ?? { label: o.status, color: 'gray' };
    return {
        id: o.id,
        order_number: o.orderNumber,
        status: o.status,
        status_label: status.label,
        status_color: status.color,
        is_paid: o.status === 'completed' || !!o.paidAt,
        paid_at: o.paidAt ?? null,
        has_receipt: !!o.fileUrl,
        receipt_url: o.fileUrl ?? null,
        notes: o.note ?? null,
        subscription_plan: {
            id: plan?.id ?? 0,
            name: plan?.name ?? '-',
            price: String(o.price ?? plan?.price ?? 0),
            duration_formatted: plan?.duration_formatted ?? '',
        },
        created_at: o.createdAt,
        updated_at: o.updatedAt ?? o.createdAt,
    };
};

const PER_PAGE = 10;

export const orderService = {
    getPaymentInfo: async (): Promise<PaymentInfo> => {
        const response = await apiClient.get<ResultDto<JavaPaymentInfo>>('/v1/config/payment-info');
        const info = unwrap(response.data);
        if (!info) {
            throw new Error('Geçersiz ödeme bilgisi formatı');
        }
        return {
            recipient_name: info.recipientName,
            recipient_surname: info.recipientSurname,
            account_holder: info.accountHolder,
            iban: info.iban,
            bank_name: info.bankName,
            iban_formatted: info.ibanFormatted,
        };
    },

    /** The Java API returns every order at once; pages are cut here. */
    getOrders: async (page: number = 1): Promise<OrdersResponse> => {
        const response = await apiClient.get<ResultDto<JavaOrder[]>>('/v1/user/orders');
        const all = (unwrap(response.data) ?? [])
            .map(toWebOrder)
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        const lastPage = Math.max(1, Math.ceil(all.length / PER_PAGE));
        const current = Math.min(Math.max(1, page), lastPage);
        return {
            orders: all.slice((current - 1) * PER_PAGE, current * PER_PAGE),
            pagination: { current_page: current, last_page: lastPage, per_page: PER_PAGE, total: all.length },
        };
    },

    createOrder: async (planId: number, receipt: File, notes?: string): Promise<{ message: string; order: Order }> => {
        const formData = new FormData();
        formData.append('subscription_plan_id', planId.toString());
        formData.append('receipt', receipt);

        if (notes?.trim()) {
            formData.append('note', notes.trim());
        }

        try {
            const response = await apiClient.post<ResultDto<JavaOrder>>('/v1/user/orders', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 60000,
            });
            const order = unwrap(response.data);
            return {
                message: response.data.message || 'Siparişiniz başarıyla oluşturuldu.',
                order: toWebOrder(order),
            };
        } catch (error: any) {
            // If it's an axios error with a response, extract the API message
            if (error.response?.data?.message) {
                throw new Error(error.response.data.message);
            }
            throw error;
        }
    }
};
