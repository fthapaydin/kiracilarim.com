/**
 * The browser writes its own bubble for required, e-mail, min/max... fields in
 * the BROWSER's language, so an English Chrome shows "Please fill out this
 * field." on our Turkish pages. This puts Turkish text in those bubbles for
 * every form, without changing what is validated.
 */
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const isField = (target: EventTarget | null): target is Field =>
    target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement;

export function turkishValidityMessage(field: Field): string {
    const v = field.validity;
    const type = field instanceof HTMLInputElement ? field.type : '';
    if (v.valueMissing) {
        if (type === 'checkbox') return 'Devam etmek için bu kutuyu işaretleyin.';
        if (type === 'file') return 'Lütfen bir dosya seçin.';
        if (type === 'radio' || field instanceof HTMLSelectElement) return 'Lütfen bir seçim yapın.';
        return 'Lütfen bu alanı doldurun.';
    }
    if (v.typeMismatch) return type === 'email' ? 'Geçerli bir e-posta adresi girin.' : 'Geçerli bir bağlantı adresi girin.';
    if (v.tooShort) return `En az ${field.getAttribute('minlength')} karakter girin.`;
    if (v.tooLong) return `En fazla ${field.getAttribute('maxlength')} karakter girebilirsiniz.`;
    if (v.rangeUnderflow) return type === 'date' ? 'Tarih çok eski.' : `En az ${field.getAttribute('min')} olmalı.`;
    if (v.rangeOverflow) return type === 'date' ? 'Tarih çok ileri.' : `En fazla ${field.getAttribute('max')} olabilir.`;
    return 'Geçerli bir değer girin.';
}

export function installTurkishValidation(): void {
    const marked = new Set<Field>();
    // A custom message keeps the field invalid, so drop it before the next try.
    const clear = () => {
        marked.forEach((field) => field.setCustomValidity(''));
        marked.clear();
    };
    document.addEventListener('invalid', (event) => {
        const field = event.target;
        if (!isField(field)) return;
        // Leave a message that the page set itself.
        if (field.validity.customError && !marked.has(field)) return;
        field.setCustomValidity('');
        field.setCustomValidity(turkishValidityMessage(field));
        marked.add(field);
    }, true);
    ['pointerdown', 'keydown', 'input', 'change'].forEach((name) => document.addEventListener(name, clear, true));
}
