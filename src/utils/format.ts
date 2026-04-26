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
