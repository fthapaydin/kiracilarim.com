/** Opens WhatsApp with the text ready to send; without a phone the user picks the chat there. */
export function openWhatsApp(phone: string | null | undefined, text: string) {
    const digits = (phone ?? '').replace(/\D/g, '').replace(/^0+/, '');
    // A ten digit number is a Turkish one without its country code.
    const target = digits.length === 10 ? `90${digits}` : digits;
    window.open(`https://wa.me/${target}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
}
