// Shared pieces for the Mülklerim, Gelir ve giderler and Aidatlar pages.
// Spec: docs/specs/panel-mulk-gider-aidat.md §2 P4. Same look as the Kiracılarım page and the tenant form.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Filter, Loader2, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePortalTarget } from '@/hooks';

export const inputBase =
    'w-full bg-app-light-variant dark:bg-white/[0.04] border border-app-light-border dark:border-white/[0.07] rounded-xl py-2.5 px-4 text-sm text-app-surface-onLight dark:text-white outline-none focus:border-app-primary/60 dark:focus:border-app-primary/50 focus:bg-white dark:focus:bg-white/[0.06] transition-all placeholder:text-app-light-muted/40 dark:placeholder:text-white/15';

export const cardBase =
    'bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl';

export const mutedText = 'text-app-light-muted dark:text-white/40';

/** Message from a failed API call, or the given fallback. */
export function apiError(err: unknown, fallback: string): string {
    const e = err as { response?: { data?: { message?: string } }; message?: string };
    // With a response but no message, the screen's own fallback says more than the generic text.
    return e?.response?.data?.message || (!e?.response && e?.message) || fallback;
}

function useMediaMatch(query: string) {
    const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const on = () => setMatches(mq.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, [query]);
    return matches;
}

function useIsDesktop() {
    return useMediaMatch('(min-width: 768px)');
}

function useIsLargeScreen() {
    return useMediaMatch('(min-width: 1024px)');
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: React.ReactNode }) {
    return (
        <div className="px-2 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h2 className="text-2xl font-medium text-app-surface-onLight dark:text-white tracking-tight">{title}</h2>
                <p className="text-[13px] text-app-light-muted dark:text-white/30 mt-1">{subtitle}</p>
            </div>
            {children}
        </div>
    );
}

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div className="space-y-1.5">
            <label className="text-xs font-medium text-app-light-muted dark:text-white/30 ml-1">{label}</label>
            {children}
            {error && <p className="text-xs text-red-500 ml-1">{error}</p>}
        </div>
    );
}

/** Right drawer on desktop, bottom tray on mobile. The submit button posts the form `formId`. */
export function FormDrawer({ open, title, titleMask, subtitle, formId, submitLabel = 'Kaydet', submitSrName, pending, onClose, children, footer = true }: {
    open: boolean; title: string; titleMask?: boolean; subtitle?: string; formId?: string; submitLabel?: string;
    submitSrName?: string; pending?: boolean; onClose: () => void; children: React.ReactNode; footer?: boolean;
}) {
    const desktop = useIsDesktop();
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !pending) onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, pending, onClose]);

    return createPortal(
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={!pending ? onClose : undefined}
                        className="fixed inset-0 md:top-[64px] z-[200] bg-black/50 backdrop-blur-md m-0"
                    />
                    <motion.div
                        role="dialog" aria-modal="true" aria-label={title}
                        initial={desktop ? { x: '100%' } : { y: '100%' }}
                        animate={desktop ? { x: 0 } : { y: 0 }}
                        exit={desktop ? { x: '100%' } : { y: '100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
                        className={cn(
                            'fixed z-[210] flex flex-col overflow-hidden m-0',
                            'bg-white dark:bg-[#13151e] shadow-2xl shadow-black/20',
                            desktop
                                ? 'top-[64px] right-0 bottom-0 w-[420px] border-l border-app-light-border dark:border-white/[0.08]'
                                : 'bottom-0 left-0 right-0 max-h-[92vh] rounded-t-3xl border-t border-app-light-border dark:border-white/[0.08]'
                        )}
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-app-light-border dark:border-white/[0.06] flex-shrink-0">
                            <div className="min-w-0">
                                <h2 data-sr-mask={titleMask ? '' : undefined} className="text-base font-medium text-app-surface-onLight dark:text-white leading-tight truncate">{title}</h2>
                                {subtitle && <p className="text-xs text-app-light-muted dark:text-white/30 mt-0.5 truncate">{subtitle}</p>}
                            </div>
                            <button
                                type="button" onClick={onClose} disabled={pending} aria-label="Kapat"
                                className="cursor-pointer w-8 h-8 rounded-xl flex items-center justify-center text-app-light-muted dark:text-white/30 hover:bg-app-light-variant dark:hover:bg-white/[0.06] disabled:opacity-40"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="overflow-y-auto flex-1 min-h-0 p-6">{children}</div>
                        {footer && formId && (
                            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-app-light-border dark:border-white/[0.06] flex-shrink-0">
                                <button
                                    type="button" onClick={onClose} disabled={pending}
                                    className="cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium text-app-surface-onLight dark:text-white/60 bg-app-light-variant dark:bg-white/[0.04] border border-app-light-border dark:border-white/[0.07] disabled:opacity-50"
                                >
                                    İptal
                                </button>
                                <button
                                    type="submit" form={formId} disabled={pending} data-sr-name={submitSrName}
                                    className="cursor-pointer px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-app-primary hover:bg-app-primary/90 flex items-center gap-2 disabled:opacity-70"
                                >
                                    {pending && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {pending ? 'Kaydediliyor...' : submitLabel}
                                </button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
}

/** Page actions: in the right column on desktop, in a side drawer opened by a labelled button on mobile. */
export function ActionSidebar({ children, label = 'İşlemler' }: { children: (close: () => void) => React.ReactNode; label?: string }) {
    const portalTarget = usePortalTarget();
    const isLarge = useIsLargeScreen();
    const [mobileOpen, setMobileOpen] = useState(false);
    const close = () => setMobileOpen(false);
    const body = (
        <aside className={cn(
            'w-full lg:w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col',
            'bg-white dark:bg-[#0F1117] lg:border-l lg:border-black/[0.08] lg:dark:border-white/[0.08] pt-6 px-3'
        )}>
            {children(close)}
        </aside>
    );
    return (
        <>
            <div className="lg:hidden fixed bottom-10 right-6 z-[60]">
                <button
                    onClick={() => setMobileOpen(true)}
                    className="cursor-pointer h-13 px-5 rounded-full bg-app-primary text-white text-[15px] font-medium shadow-lg flex items-center gap-2 border border-white/10"
                >
                    <Plus className="w-5 h-5" /> {label}
                </button>
            </div>
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}
                            className="fixed m-0 inset-0 bg-[#0F1117]/60 backdrop-blur-sm z-[110] lg:hidden"
                        />
                        <motion.div
                            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                            className="fixed m-0 inset-y-0 right-0 w-[280px] bg-white dark:bg-[#0F1117] z-[200] lg:hidden flex flex-col shadow-2xl"
                        >
                            <div className="flex justify-end p-4">
                                <button onClick={close} aria-label="Kapat" className="p-2 rounded-full bg-black/5 dark:bg-white/5 text-app-light-muted">
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto">{body}</div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
            {portalTarget && isLarge && createPortal(body, portalTarget)}
        </>
    );
}

export function SidebarLabel({ children }: { children: React.ReactNode }) {
    return <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3 tracking-wider">{children}</p>;
}

export function SidebarAction({ icon: Icon, label, onClick }: { icon: React.ElementType; label: string; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-primary hover:bg-app-primary/5 transition-colors text-left"
        >
            <span className="w-6 h-6 rounded-xl bg-app-primary/10 flex items-center justify-center"><Icon className="w-3.5 h-3.5" /></span>
            <span className="font-medium">{label}</span>
        </button>
    );
}

export function SidebarTab({ active, label, icon: Icon, onClick }: { active: boolean; label: string; icon: React.ElementType; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                'cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] transition-colors',
                active ? 'bg-app-primary/5 text-app-primary font-medium' : 'text-app-light-muted dark:text-white/40 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
            )}
        >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
        </button>
    );
}

export function SidebarDivider() {
    return <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 my-4" />;
}

export function EmptyState({ icon: Icon, title, text, children }: { icon: React.ElementType; title: string; text?: string; children?: React.ReactNode }) {
    return (
        <div className="py-16 px-6 text-center flex flex-col items-center gap-3">
            <Icon className="w-12 h-12 text-app-light-muted/50 dark:text-white/15" />
            <p className="text-base font-medium text-app-surface-onLight dark:text-white">{title}</p>
            {text && <p className={cn('text-sm max-w-md', mutedText)}>{text}</p>}
            {children && <div className="mt-2 flex flex-wrap gap-2 justify-center">{children}</div>}
        </div>
    );
}

export function ErrorBox({ text, onRetry }: { text: string; onRetry?: () => void }) {
    return (
        <div className="p-4 bg-red-400/10 border border-red-400/20 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-red-500 dark:text-red-400 text-sm mx-2">
            <span>{text}</span>
            {onRetry && <button onClick={onRetry} className="cursor-pointer underline underline-offset-4">Tekrar dene</button>}
        </div>
    );
}

export function PrimaryButton({ children, onClick, type = 'button', disabled, className }: {
    children: React.ReactNode; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean; className?: string;
}) {
    return (
        <button
            type={type} onClick={onClick} disabled={disabled}
            className={cn('cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-app-primary hover:bg-app-primary/90 disabled:opacity-60 inline-flex items-center justify-center gap-2', className)}
        >
            {children}
        </button>
    );
}

export function SecondaryButton({ children, onClick, disabled, className }: {
    children: React.ReactNode; onClick?: () => void; disabled?: boolean; className?: string;
}) {
    return (
        <button
            type="button" onClick={onClick} disabled={disabled}
            className={cn('cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium text-app-surface-onLight dark:text-white/80 bg-app-light-variant dark:bg-white/[0.04] border border-app-light-border dark:border-white/[0.07] hover:border-app-primary/40 disabled:opacity-60 inline-flex items-center justify-center gap-2', className)}
        >
            {children}
        </button>
    );
}

/** Small "⋯" menu for a card or row. */
export function RowMenu({ items }: { items: { label: string; onClick: () => void; danger?: boolean }[] }) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (!open) return;
        const off = () => setOpen(false);
        window.addEventListener('click', off);
        return () => window.removeEventListener('click', off);
    }, [open]);
    return (
        <div className="relative">
            <button
                type="button" aria-label="Seçenekler" aria-expanded={open}
                onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
                className="cursor-pointer w-8 h-8 rounded-lg flex items-center justify-center text-app-light-muted dark:text-white/40 hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
            >
                <span className="text-lg leading-none">⋯</span>
            </button>
            {open && (
                <div className="absolute right-0 top-9 z-30 min-w-[150px] p-1.5 rounded-xl bg-white dark:bg-[#1a1d25] border border-black/[0.08] dark:border-white/10 shadow-xl">
                    {items.map(it => (
                        <button
                            key={it.label} type="button"
                            onClick={(e) => { e.stopPropagation(); setOpen(false); it.onClick(); }}
                            className={cn(
                                'cursor-pointer w-full text-left px-3 py-2 rounded-lg text-[13px] hover:bg-black/[0.05] dark:hover:bg-white/[0.05]',
                                it.danger ? 'text-red-500' : 'text-app-surface-onLight dark:text-white'
                            )}
                        >
                            {it.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * A page's right column. On large screens it goes into the layout's right
 * sidebar; below 1024px that sidebar is hidden, so the same content is shown
 * either in place (`inline`) or in a drawer opened by a round button (`drawer`).
 * Without this, buttons that live only in the sidebar (Siparişi Tamamla,
 * Yeni Talep) cannot be reached on a phone or tablet.
 */
export function ResponsiveSidebar({ children, mode = 'drawer', icon: Icon = Filter, label = 'İşlemler' }: {
    children: React.ReactNode;
    /** `desktop`: large screens only (e.g. a loading skeleton). */
    mode?: 'drawer' | 'inline' | 'desktop';
    icon?: React.ElementType;
    label?: string;
}) {
    const isLarge = useIsLargeScreen();
    const [target, setTarget] = useState<Element | null>(null);
    const [open, setOpen] = useState(false);
    useEffect(() => { setTarget(document.getElementById('right-sidebar-portal')); }, []);

    if (isLarge) return target ? createPortal(children, target) : null;
    if (mode === 'desktop') return null;

    // The sidebar bodies are sized for the desktop column (fixed width, left border, full height).
    const fit = '[&>aside]:w-full [&>aside]:h-auto [&>aside]:border-l-0 [&>aside]:overflow-visible';

    if (mode === 'inline') {
        return <div className={cn(fit, cardBase, 'overflow-hidden [&>aside]:bg-transparent [&>aside]:pb-6')}>{children}</div>;
    }

    return (
        <>
            <div className="fixed bottom-10 right-6 z-[60]">
                <button
                    onClick={() => setOpen(true)} aria-label={label}
                    className="cursor-pointer w-14 h-14 rounded-full bg-app-primary text-white shadow-lg flex items-center justify-center border border-white/10"
                >
                    <Icon className="w-6 h-6" />
                </button>
            </div>
            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}
                            className="fixed m-0 inset-0 bg-[#0F1117]/60 backdrop-blur-sm z-[110]"
                        />
                        <motion.div
                            role="dialog" aria-modal="true" aria-label={label}
                            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                            className="fixed m-0 inset-y-0 right-0 w-[300px] max-w-[85vw] bg-white dark:bg-[#0F1117] z-[200] flex flex-col shadow-2xl"
                        >
                            <div className="flex justify-end p-4">
                                <button onClick={() => setOpen(false)} aria-label="Kapat" className="cursor-pointer p-2 rounded-full bg-black/5 dark:bg-white/5 text-app-light-muted">
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                            {/* A tapped action or tab closes the drawer, as on the other pages. */}
                            <div
                                className={cn('flex-1 overflow-y-auto', fit)}
                                onClick={(e) => { if ((e.target as HTMLElement).closest('button:not(:disabled)')) setOpen(false); }}
                            >
                                {children}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
