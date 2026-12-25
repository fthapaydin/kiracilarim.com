interface Installment { month: number; is_paid?: boolean | number | null }

/** Due date of an installment: contract start + (month - 1) months, as on the server. */
export function installmentDueDate(startDate: string | null | undefined, month: number): Date | null {
    const [y, m, d] = (startDate ?? '').slice(0, 10).split('-').map(Number);
    if (!y || !m || !d) return null;
    const index = m - 1 + month - 1;
    // 31 January + 1 month is the last day of February.
    return new Date(y, index, Math.min(d, new Date(y, index + 1, 0).getDate()));
}

/** Unpaid and past its due date. */
export function isOverdue(startDate: string | null | undefined, payment: Installment): boolean {
    if (payment.is_paid === true || payment.is_paid === 1) return false;
    const due = installmentDueDate(startDate, payment.month);
    return !!due && due < new Date(new Date().setHours(0, 0, 0, 0));
}

export const overdueInstallments = (startDate: string | null | undefined, payments: Installment[] | null | undefined): number =>
    (payments ?? []).filter((p) => isOverdue(startDate, p)).length;
