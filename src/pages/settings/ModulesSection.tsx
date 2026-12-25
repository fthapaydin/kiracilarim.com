import { Link } from 'react-router-dom';
import { Building2, KeyRound, ReceiptText } from 'lucide-react';

import { useAppSelector } from '@/hooks';
import { cn } from '@/lib/utils';
import { PATHS } from '@/routes/paths';
import { cardBase, mutedText, PrimaryButton } from '@/components/shared/PanelKit';
import { ModuleCode, useOpenModule } from '@/features/modules/useOpenModule';

const MODULES: { code: ModuleCode; title: string; text: string; icon: typeof Building2; path: string }[] = [
    { code: 'LANDLORD', title: 'Kira takibi', text: 'Kiracılar, mülkler, kira ödemeleri, gelir ve giderler.', icon: Building2, path: PATHS.HOME },
    { code: 'DUES', title: 'Aidat takibi', text: 'Apartman yöneticileri için: dairelerin aidatları, borç takibi, makbuz.', icon: ReceiptText, path: PATHS.DUES },
    { code: 'TENANT', title: 'Kiracı modu', text: 'Kirada oturanlar için: kendi kira ve aidat ödemeleriniz. Şimdilik mobil uygulamada.', icon: KeyRound, path: PATHS.TENANT_MODE },
];

/** Which modules the account uses. Open modules share one menu, so there is nothing to switch between. */
export function ModulesSection() {
    const open = useAppSelector(s => s.auth.user?.modules) ?? [];
    const openModule = useOpenModule();

    return (
        <section className="space-y-4">
            <p className={cn('text-sm', mutedText)}>
                Açtığınız modüller soldaki menüde birlikte görünür; aralarında geçiş yapmanız gerekmez.
            </p>
            {MODULES.map(m => (
                <div key={m.code} className={cn(cardBase, 'p-5 flex flex-col sm:flex-row sm:items-center gap-4')}>
                    <m.icon className="w-6 h-6 text-app-primary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                        <h3 className="text-[15px] font-medium text-app-surface-onLight dark:text-white">{m.title}</h3>
                        <p className={cn('text-sm mt-0.5', mutedText)}>{m.text}</p>
                    </div>
                    {open.includes(m.code) ? (
                        <Link to={m.path} className="text-sm font-medium text-app-primary hover:underline whitespace-nowrap">Açık, sayfaya git</Link>
                    ) : (
                        <PrimaryButton onClick={() => openModule.mutate(m.code)} disabled={openModule.isPending}>
                            {openModule.isPending && openModule.variables === m.code ? 'Açılıyor...' : 'Modülü aç'}
                        </PrimaryButton>
                    )}
                </div>
            ))}
        </section>
    );
}
