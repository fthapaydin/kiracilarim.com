export const formatCurrency = (amount: number | string) => {
    const value = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(value)) return '₺0';
    
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value).replace('TL', '₺').trim();
};

export const formatNumericInput = (val: string | number) => {
    if (!val && val !== 0) return '';
    const numericValue = typeof val === 'string' ? val.replace(/\D/g, '') : val.toString();
    if (!numericValue) return '';
    return parseInt(numericValue).toLocaleString('tr-TR');
};

export const parseNumericInput = (val: string) => {
    return val.replace(/\D/g, '');
};

/** Money with kuruş when there is any: "₺1.250,50", "₺500". */
export const formatMoney = (amount: number) =>
    new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(amount);

/** Local calendar day as yyyy-mm-dd; toISOString() would give yesterday just after midnight in Turkey. */
export const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/**
 * Formats a typed amount as "1.250,50" (at most two decimals). A dot is a thousands
 * separator (people do type "20.000"), except in a pasted "1250.50".
 */
export const formatAmountInput = (value: string) => {
    if (/^\d{4,}\.\d{1,2}$/.test(value)) value = value.replace('.', ',');
    const [whole, ...rest] = value.replace(/[^\d,]/g, '').split(',');
    const digits = whole.slice(0, 9);
    const grouped = digits ? Number(digits).toLocaleString('tr-TR') : '';
    return rest.length ? `${grouped || '0'},${rest.join('').slice(0, 2)}` : grouped;
};

/** Reads "1.250,50" back as 1250.5; 0 when empty. */
export const parseAmountInput = (value: string) => Number(value.replace(/\./g, '').replace(',', '.')) || 0;

export const formatDate = (date: string | null) => {
    if (!date) return '-';
    try {
        const d = new Date(date);
        if (isNaN(d.getTime())) return date;
        return new Intl.DateTimeFormat('tr-TR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(d);
    } catch (e) {
        return date;
    }
};
