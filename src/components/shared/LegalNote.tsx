/** Shown where personal data is collected (KVKK m. 10): what happens with it, before the form is sent. */
export function LegalNote({ action = 'Hesap açarken' }: { action?: string }) {
    const link = 'font-medium text-app-primary hover:underline';
    return (
        <p className="text-[12px] leading-relaxed text-app-light-muted dark:text-app-dark-muted">
            {action} verdiğiniz bilgilerin nasıl kullanıldığını{' '}
            <a className={link} href="/gizlilik-politikasi/" target="_blank" rel="noopener noreferrer">gizlilik politikasında</a>
            {' '}ve{' '}
            <a className={link} href="/gizlilik-politikasi/#kvkk" target="_blank" rel="noopener noreferrer">KVKK aydınlatma metninde</a>
            {' '}okuyabilirsiniz.
        </p>
    );
}
