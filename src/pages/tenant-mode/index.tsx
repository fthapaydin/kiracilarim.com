// Kiracı modu: available in the mobile app only for now; the web panel shows a "coming soon" page.
import { Smartphone, KeyRound, Bell, FileText, Wallet } from 'lucide-react';
import { usePageTitle } from '@/hooks';
import { PageHeader, cardBase, mutedText } from '@/components/shared/PanelKit';
import { cn } from '@/lib/utils';

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.fatalsoft.kiratakip&hl=tr';

const features = [
    { icon: Wallet, title: 'Ödemelerim', text: 'Kira ve aidat ödemelerinizi, geçmiş tahsilatlarınızı görün.' },
    { icon: Bell, title: 'Hatırlatmalar', text: 'Ödeme günü yaklaşınca bildirim alın.' },
    { icon: FileText, title: 'Sözleşme ve belgeler', text: 'Ev sahibinizin paylaştığı sözleşme ve dosyalara ulaşın.' },
    { icon: KeyRound, title: 'Davet koduyla bağlanma', text: 'Ev sahibinizin gönderdiği kodla hesabınızı eşleyin.' },
];

export default function TenantModePage() {
    usePageTitle('Kiracı modu');
    return (
        <div className="space-y-6">
            <PageHeader title="Kiracı modu" subtitle="Kiracı olarak kullandığınız hesabın web görünümü" />

            <div className={cn(cardBase, 'p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center')}>
                <div className="w-14 h-14 rounded-2xl bg-app-primary/10 text-app-primary flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-7 h-7" />
                </div>
                <div className="flex-1 min-w-0">
                    <span className="inline-block mb-2 px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-600 dark:text-amber-400 text-[11px] font-semibold uppercase tracking-wide">Yakında</span>
                    <h3 className="text-lg font-medium text-app-surface-onLight dark:text-white">Kiracı modu şimdilik mobil uygulamada</h3>
                    <p className={cn('text-sm mt-1', mutedText)}>
                        Bu bölümü web paneline ekliyoruz. O zamana kadar kiracı modunu görüntülemek için Kiranet mobil uygulamasına girin.
                    </p>
                </div>
                <a
                    href={PLAY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-full bg-app-primary text-white text-sm font-medium shadow-lg shadow-app-primary/20 hover:bg-app-primary/90 transition-colors whitespace-nowrap"
                >
                    Uygulamayı aç
                </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {features.map(f => (
                    <div key={f.title} className={cn(cardBase, 'p-5 flex gap-4 opacity-80')}>
                        <f.icon className="w-5 h-5 text-app-primary flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-[15px] font-medium text-app-surface-onLight dark:text-white">{f.title}</p>
                            <p className={cn('text-sm mt-0.5', mutedText)}>{f.text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
