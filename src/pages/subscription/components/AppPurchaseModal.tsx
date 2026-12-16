// Plans are bought in the mobile app (Google Play Billing); the web panel only points there.
// The backend verifies the Play purchase and the plan then applies to this account on the web too.
import { AnimatePresence, motion } from 'framer-motion';
import { Smartphone, X } from 'lucide-react';
import type { SubscriptionPlan } from '@/features/subscription/types';
import { formatCurrency } from '@/utils/format';

export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.fatalsoft.kiratakip&hl=tr';

export function AppPurchaseModal({ plan, onClose }: { plan: SubscriptionPlan | null; onClose: () => void }) {
    return (
        <AnimatePresence>
            {plan && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
                        className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm m-0"
                    />
                    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 pointer-events-none">
                        <motion.div
                            role="dialog" aria-modal="true" aria-labelledby="app-purchase-title"
                            initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.97 }}
                            className="pointer-events-auto w-full max-w-md rounded-3xl bg-white dark:bg-[#161922] border border-app-light-border dark:border-white/10 shadow-2xl p-6"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="w-11 h-11 rounded-2xl bg-app-primary/10 text-app-primary flex items-center justify-center">
                                    <Smartphone className="w-5 h-5" />
                                </div>
                                <button onClick={onClose} aria-label="Kapat" className="cursor-pointer w-8 h-8 rounded-xl flex items-center justify-center text-app-light-muted dark:text-white/40 hover:bg-black/[0.05] dark:hover:bg-white/[0.06]">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <h2 id="app-purchase-title" className="mt-4 text-lg font-medium text-app-surface-onLight dark:text-white">
                                {plan.name} paketini uygulamadan alın
                            </h2>
                            <p className="mt-1 text-[13px] text-app-light-muted dark:text-white/40">
                                {formatCurrency(plan.price)} · {plan.duration_formatted}
                            </p>
                            <ol className="mt-5 space-y-2.5 text-sm text-app-surface-onLight dark:text-white/80 list-decimal pl-5">
                                <li>Kiranet uygulamasını Google Play'den indirin ya da açın.</li>
                                <li>Bu hesapla giriş yapın.</li>
                                <li>Ayarlar &gt; "Paketimi görüntüle veya yükselt" bölümünden paketi seçip Google Play ile ödeyin.</li>
                            </ol>
                            <p className="mt-4 text-[13px] text-app-light-muted dark:text-white/40">
                                Ödeme Google Play üzerinden alınır. Paketiniz onaylandığında web panelinde de hemen geçerli olur.
                            </p>
                            <div className="mt-6 flex flex-col sm:flex-row gap-3">
                                <a
                                    href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer"
                                    className="flex-1 inline-flex items-center justify-center px-5 py-3 rounded-xl text-sm font-medium text-white bg-app-primary hover:bg-app-primary/90"
                                >
                                    Google Play'de aç
                                </a>
                                <button
                                    onClick={onClose}
                                    className="cursor-pointer flex-1 px-5 py-3 rounded-xl text-sm font-medium text-app-surface-onLight dark:text-white/70 bg-app-light-variant dark:bg-white/[0.04] border border-app-light-border dark:border-white/[0.07]"
                                >
                                    Kapat
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
