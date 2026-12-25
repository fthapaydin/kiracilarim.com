import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { formatAmountInput, formatMoney, parseAmountInput } from '@/utils/format';
import { color, line, type } from '../landing/design';
import { Heading, TextLink } from '../landing/components/primitives';
import { PATHS } from '@/routes/paths';
import { latestRate, rentIncreaseFaq, tuikUrl } from './content';
import { Field, field, ToolPage } from './ToolPage';

function Calculator() {
    const [rent, setRent] = useState('');
    const [rate, setRate] = useState('');

    useEffect(() => {
        const now = new Date();
        if (now.getFullYear() === latestRate.year && now.getMonth() + 1 === latestRate.month) setRate(latestRate.value);
    }, []);

    const current = parseAmountInput(rent);
    const percent = parseAmountInput(rate);
    const rateError = percent > 200 ? 'Oranı yüzde olarak yazın, örneğin 31,13.' : undefined;
    const ready = current > 0 && percent > 0 && !rateError;
    const next = Math.round(current * (100 + percent)) / 100;

    const rows = [
        { label: 'Aylık artış', value: ready ? formatMoney(Math.round((next - current) * 100) / 100) : '-' },
        { label: 'Yeni yıllık kira', value: ready ? formatMoney(Math.round(next * 1200) / 100) : '-' },
    ];

    return (
        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
            <div className="space-y-5">
                <Field label="Şu anki aylık kira (₺)">
                    <input className={field} inputMode="decimal" placeholder="Örn. 20.000" value={rent} onChange={(e) => setRent(formatAmountInput(e.target.value))} />
                </Field>
                <Field
                    label="TÜFE on iki aylık ortalama değişim (%)"
                    error={rateError}
                    hint={`${latestRate.label} yenilemeleri için ${latestRate.value} (TÜİK, ${latestRate.source} verisi). Başka bir ay için o ayın oranını yazın.`}
                >
                    <input className={field} inputMode="decimal" placeholder="Örn. 31,13" value={rate} onChange={(e) => setRate(formatAmountInput(e.target.value.replace('.', ',')))} />
                </Field>
            </div>
            <div aria-live="polite">
                <p className={cn(type.small, color.muted)}>Yeni kira en fazla</p>
                <p className={cn(type.h2, 'mt-1 mb-5 break-words')}>{ready ? formatMoney(next) : '-'}</p>
                <dl>
                    {rows.map((r) => (
                        <div key={r.label} className={cn('flex justify-between gap-4 py-3 border-t', line.border, type.body)}>
                            <dt className={color.muted}>{r.label}</dt>
                            <dd className="font-medium">{r.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </div>
    );
}

export default function RentIncreasePage() {
    return (
        <ToolPage
            path={PATHS.RENT_INCREASE}
            title="Kira artışı hesaplama"
            intro="Kiranızı ve TÜFE oranını yazın, yenilenen dönemde uygulanabilecek en yüksek kirayı görün."
            tool={<Calculator />}
            faq={rentIncreaseFaq}
            cta="Sözleşme yılı dolmadan haber verelim. Kiranet kira artışı zamanını telefonunuza bildirir."
        >
            <Heading level={2} className={cn(color.fg, 'mb-2')}>Kira artışı nasıl hesaplanır?</Heading>
            <p>Hesap basittir: mevcut kira, artış oranıyla çarpılır ve üzerine eklenir.</p>
            <p className={cn('pl-4 border-l-2', line.accent, color.fg)}>Yeni kira = Mevcut kira × (1 + oran ÷ 100)</p>
            <p>Örneğin kira 20.000 ₺ ve oran yüzde 31,13 ise artış 6.226 ₺, yeni kira en fazla 26.226 ₺ olur.</p>
            <Heading level={3} className={cn(color.fg, 'pt-4 mb-2')}>Yasal sınır nedir?</Heading>
            <p>Türk Borçlar Kanunu’nun 344. maddesi, konut ve çatılı işyeri kiralarında yenilenen dönemin artışını TÜFE’nin on iki aylık ortalamalara göre değişim oranıyla sınırlar. Ev sahibi ve kiracı daha düşük bir oranda anlaşabilir, bu oranın üstünde yapılan anlaşma aşan kısım için geçerli olmaz.</p>
            <p>Güncel oranı <TextLink href={tuikUrl} external>TÜİK’in enflasyon ve fiyat sayfasından</TextLink> kontrol edebilirsiniz.</p>
            <Heading level={3} className={cn(color.fg, 'pt-4 mb-2')}>Artıştan sonra</Heading>
            <p>Yeni tutarı kiracınıza yazılı bildirin ve ödeme yapıldığında <TextLink to={PATHS.RECEIPT}>kira makbuzu</TextLink> verin. Bu sayfa bilgilendirme amaçlıdır, hukuki danışmanlık yerine geçmez.</p>
        </ToolPage>
    );
}
