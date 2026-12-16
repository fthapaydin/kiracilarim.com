// Miniature app screens with sample data. Spec: docs/specs/landing-design.md §6 (exceptions apply only here).
import { cn } from '@/lib/utils';
import { color, line, radius, surface } from '../design';
import type { MockKey } from '../content';

const toneClass: Record<string, string> = {
    success: 'bg-app-semantic-success/12 text-app-semantic-success',
    error: 'bg-app-semantic-error/12 text-app-semantic-error',
    warning: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    info: 'bg-app-primary/12 text-app-primary-ink dark:text-app-primary',
};

const screenRow = 'bg-app-surface-light dark:bg-app-surface-dark';
const tiny = 'text-app-surface-onLight/55 dark:text-app-surface-onDark/55';

const sampleTenants = [
    { name: 'Daire 3 · Kat 2', person: 'Örnek Kiracı A', amount: '18.500 ₺', status: 'Ödendi', tone: 'success' },
    { name: 'Dükkan · Zemin', person: 'Örnek Kiracı B', amount: '27.000 ₺', status: '5 gün gecikti', tone: 'error' },
    { name: 'Daire 7 · Kat 4', person: 'Örnek Kiracı C', amount: '16.000 ₺', status: '3 gün kaldı', tone: 'warning' },
    { name: 'Daire 1 · Bahçe', person: 'Örnek Kiracı D', amount: '21.250 ₺', status: 'Kısmi', tone: 'info' },
] as const;

export function PhoneMockup() {
    return (
        <div className="mx-auto w-[280px] sm:w-[300px]" aria-hidden="true">
            <div className="rounded-[40px] p-2.5 bg-app-surface-dark dark:bg-app-dark-elevated shadow-xl shadow-black/15">
                <div className={cn('rounded-[32px] overflow-hidden', screenRow, color.fg)}>
                    <div className={cn('flex items-center justify-between px-6 pt-3 pb-2 text-[10px]', tiny)}>
                        <span>09:41</span>
                        <span className="w-16 h-4 rounded-full bg-app-surface-dark dark:bg-black" />
                        <span>%82</span>
                    </div>
                    <div className="px-5 pt-2 pb-4">
                        <p className={cn('text-[11px]', tiny)}>Bu ay tahsil edilen</p>
                        <p className="text-[24px] font-medium tracking-tight">39.750 ₺</p>
                        <div className="mt-3 h-1.5 rounded-full bg-black/[0.06] dark:bg-white/10 overflow-hidden">
                            <div className="h-full w-[48%] rounded-full bg-app-primary" />
                        </div>
                        <div className={cn('mt-2 flex justify-between text-[10px]', tiny)}>
                            <span>Beklenen 82.750 ₺</span>
                            <span className="text-app-semantic-error">1 gecikme</span>
                        </div>
                    </div>
                    <div className="px-3 pb-4 space-y-2">
                        {sampleTenants.map((t) => (
                            <div key={t.name} className="flex items-center gap-3 rounded-2xl bg-white dark:bg-app-dark-variant px-3 py-2.5">
                                <div className="w-8 h-8 rounded-xl bg-app-primary/12 text-app-primary-ink dark:text-app-primary flex items-center justify-center text-[11px] font-medium">
                                    {t.person.slice(-1)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[12px] font-medium truncate">{t.name}</p>
                                    <p className={cn('text-[10px] truncate', tiny)}>{t.person}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[11px] font-medium">{t.amount}</p>
                                    <span className={cn('inline-block mt-0.5 px-1.5 py-0.5 rounded-md text-[9px]', toneClass[t.tone])}>{t.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className={cn('grid grid-cols-4 border-t border-black/[0.06] dark:border-white/[0.07] py-2.5 text-[9px] text-center', tiny)}>
                        <span className="text-app-primary-ink dark:text-app-primary">Kiracılar</span>
                        <span>Mülkler</span>
                        <span>Hizmetler</span>
                        <span>Ayarlar</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MockFrame({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className={cn(surface.raised, 'border p-5 md:p-6 shadow-sm', line.border, radius.card, color.fg)} aria-hidden="true">
            <p className={cn('text-[12px] mb-4', color.muted)}>{title}</p>
            {children}
        </div>
    );
}

function PaymentPlanMock() {
    const rows = [
        { m: 'Ocak 2026', v: '18.500 ₺', s: 'Ödendi', tone: 'success' },
        { m: 'Şubat 2026', v: '18.500 ₺', s: 'Ödendi', tone: 'success' },
        { m: 'Mart 2026', v: '9.000 / 18.500 ₺', s: 'Kısmi', tone: 'info' },
        { m: 'Nisan 2026', v: '18.500 ₺', s: 'Bekliyor', tone: 'warning' },
    ];
    return (
        <MockFrame title="Daire 3 · ödeme planı">
            <div className="space-y-2">
                {rows.map((r) => (
                    <div key={r.m} className={cn('flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5', screenRow)}>
                        <span className={cn('text-[13px]', color.muted)}>{r.m}</span>
                        <span className="flex items-center gap-2">
                            <span className="text-[13px] font-medium">{r.v}</span>
                            <span className={cn('px-2 py-0.5 rounded-md text-[11px]', toneClass[r.tone])}>{r.s}</span>
                        </span>
                    </div>
                ))}
            </div>
        </MockFrame>
    );
}

function RemindersMock() {
    const items = [
        { t: 'Kira Ödeme Hatırlatması', d: 'Daire 7 için ödeme 3 gün sonra.', c: 'border-app-primary' },
        { t: 'Gecikmiş Aidat Ödemesi', d: 'Daire 3 aidatı ödenmedi.', c: 'border-app-semantic-error' },
        { t: 'Kira Artışı Zamanı', d: 'Dükkan sözleşmesi 30 gün sonra yeni yılına giriyor.', c: 'border-amber-500' },
    ];
    return (
        <MockFrame title="Bildirimler">
            <div className="space-y-2">
                {items.map((i) => (
                    <div key={i.t} className={cn('rounded-xl px-3.5 py-2.5 border-l-4', screenRow, i.c)}>
                        <p className="text-[13px] font-medium">{i.t}</p>
                        <p className={cn('text-[12px] mt-0.5', color.muted)}>{i.d}</p>
                    </div>
                ))}
            </div>
        </MockFrame>
    );
}

function ExpensesMock() {
    const bars = [
        { l: 'Tahsil edilen kira', v: 100, a: '222.000 ₺', c: 'bg-app-primary' },
        { l: 'Giderler', v: 18, a: '39.400 ₺', c: 'bg-app-semantic-error/80' },
        { l: 'Net', v: 82, a: '182.600 ₺', c: 'bg-app-semantic-success' },
    ];
    const expenses = ['Aidat', 'Bakım-onarım', 'Emlak vergisi', 'DASK'];
    return (
        <MockFrame title="2026 · Dükkan · gelir ve gider">
            <div className="space-y-4">
                {bars.map((b) => (
                    <div key={b.l}>
                        <div className="flex justify-between text-[12.5px] mb-1.5">
                            <span className={color.muted}>{b.l}</span>
                            <span className="font-medium">{b.a}</span>
                        </div>
                        <div className="h-2 rounded-full bg-black/[0.05] dark:bg-white/[0.07] overflow-hidden">
                            <div className={cn('h-full rounded-full', b.c)} style={{ width: `${b.v}%` }} />
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-5">
                {expenses.map((e) => (
                    <span key={e} className={cn('px-2.5 py-1 rounded-md text-[11.5px]', screenRow, color.muted)}>{e}</span>
                ))}
            </div>
        </MockFrame>
    );
}

function InviteMock() {
    return (
        <MockFrame title="Kiracıyı davet et">
            <div className={cn('rounded-xl px-4 py-5 text-center', screenRow)}>
                <p className={cn('text-[12px] mb-2', color.muted)}>Davet kodu</p>
                <p className={cn('text-[26px] font-medium tracking-[0.25em]', color.accent)}>K7RM4PQX</p>
                <p className={cn('text-[12px] mt-2', color.muted)}>7 gün geçerli · tek kullanımlık</p>
            </div>
            <div className={cn('mt-3 rounded-xl border border-dashed px-4 py-3 text-[12.5px]', line.border)}>
                <span className="font-medium">Kiracının ekranında:</span>{' '}
                <span className={color.muted}>kira tutarı, ödeme planı ve ödenen aylar. Değiştiremez, yalnızca görür.</span>
            </div>
        </MockFrame>
    );
}

export function FeatureMock({ kind }: { kind: MockKey }) {
    switch (kind) {
        case 'payments': return <PaymentPlanMock />;
        case 'reminders': return <RemindersMock />;
        case 'expenses': return <ExpensesMock />;
        case 'invite': return <InviteMock />;
    }
}
