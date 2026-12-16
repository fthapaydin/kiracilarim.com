import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User,
    Lock,
    Palette,
    ShieldCheck,
    Camera,
    Check,
    Loader2
} from 'lucide-react';
import { useAppDispatch, useAppSelector, usePageTitle } from '@/hooks';
import { authService } from '@/features/auth/service';
import { useTheme } from '@/components/ThemeProvider';
import { useToast } from '@/components/Toast/useToast';
import { profileSchema, passwordSchema, ProfileFormValues, PasswordFormValues } from '@/types/auth';
import { cn, formatPhoneNumber } from '@/lib/utils';
import { setAuthSuccess, updateToken } from '@/features/auth';

type SettingsTab = 'profile' | 'security' | 'notifications' | 'appearance';

// ─── Settings Sidebar Component ───────────────────────────────────────────────
function SettingsSidebar({ activeTab, onTabChange }: {
    activeTab: SettingsTab;
    onTabChange: (tab: SettingsTab) => void
}) {
    const tabs = [
        { id: 'profile', label: 'Hesap Bilgileri', icon: User },
        { id: 'notifications', label: 'Bildirimler', icon: Lock, isTodo: true },
        { id: 'appearance', label: 'Görünüm', icon: Palette },
    ];

    return (
        <aside className={cn(
            "w-[280px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
            "bg-white dark:bg-[#0F1117]",
            "border-l border-black/[0.08] dark:border-white/[0.08]",
            "pt-6 px-3"
        )}>
            <div className="flex-1">
                <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3 tracking-wider">
                    Görünüm
                </p>

                <nav className="px-1 space-y-1">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => !tab.isTodo && onTabChange(tab.id as SettingsTab)}
                                className={cn(
                                    "cursor-pointer w-full flex items-center gap-3 px-5 py-3 rounded-full transition-all group",
                                    isActive
                                        ? "bg-app-primary text-white shadow-lg shadow-app-primary/20"
                                        : "text-app-surface-onLight/60 dark:text-white/40 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]",
                                    tab.isTodo && "opacity-60 cursor-not-allowed"
                                )}
                            >
                                <Icon className={cn("w-[18px] h-[18px] flex-shrink-0 transition-all", isActive ? "text-white" : "text-app-light-muted dark:text-white/30 group-hover:text-app-surface-onLight dark:group-hover:text-white")} />
                                <span className="text-[14px] font-medium">{tab.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>
        </aside>
    );
}

export default function SettingsPage() {
    usePageTitle("Ayarlar");
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.auth);
    const { theme, toggleTheme } = useTheme();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [portalTarget, setPortalTarget] = useState<Element | null>(null);

    const profileForm = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            name: user?.name || '',
            surname: user?.surname || '',
            email: user?.email || '',
            phone: user?.phone || '',
        },
    });

    const passwordForm = useForm<PasswordFormValues>({
        resolver: zodResolver(passwordSchema),
    });

    useEffect(() => {
        setPortalTarget(document.getElementById('right-sidebar-portal'));
    }, []);

    useEffect(() => {
        if (user) {
            profileForm.reset({
                name: user.name,
                surname: user.surname,
                email: user.email,
                phone: user.phone || '',
            });
        }
    }, [user, profileForm]);

    // An account created with Google has no password of its own: it sets one without the current password.
    const hasPassword = user?.has_password !== false;

    const onPasswordSubmit = async (data: PasswordFormValues) => {
        if (hasPassword && !data.current_password) {
            passwordForm.setError('current_password', { message: 'Mevcut şifrenizi girin' });
            return;
        }
        try {
            setIsSubmitting(true);
            const response = await authService.updatePassword(hasPassword ? data : { ...data, current_password: undefined });
            if (response.token) {
                dispatch(updateToken(response.token));
            }
            passwordForm.reset();
            if (!hasPassword && user) {
                dispatch(setAuthSuccess({ user: { ...user, has_password: true }, token: localStorage.getItem('token') || '' }));
            }
            showToast(hasPassword ? 'Şifreniz başarıyla değiştirildi.' : 'Şifreniz belirlendi. Artık e-posta ve şifreyle de giriş yapabilirsiniz.', 'success');
        } catch (error: any) {
            const apiError = error.response?.data;
            const message = apiError?.errors?.[0] || apiError?.message || 'Şifre değiştirilemedi.';
            showToast(message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="w-full">
            <div className="mb-10">
                <h1 className="text-[32px] font-semibold text-[#0F1117] dark:text-white tracking-tight">Ayarlar</h1>
                <p className="text-[#0F1117]/40 dark:text-white/40 mt-1">Hesap ayarlarınızı ve tercihlerinizi buradan yönetin.</p>
            </div>

            <div className="flex flex-col gap-12">
                <div className="flex-1">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                        >
                            {activeTab === 'profile' && (
                                <div className="space-y-12">
                                    {/* ── Read-only Profile Section ── */}
                                    <section>
                                        <div className="flex items-center gap-6 mb-10">
                                            <div className="relative">
                                                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-app-primary to-app-primary-muted flex items-center justify-center text-[28px] font-medium text-white shadow-xl ring-4 ring-white dark:ring-[#0F1117]">
                                                    {user?.name?.[0]}{user?.surname?.[0]}
                                                </div>
                                                <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-black/10 dark:bg-white/10 backdrop-blur-md flex items-center justify-center text-white/40">
                                                    <Camera className="w-4 h-4" />
                                                </div>
                                            </div>
                                            <div>
                                                <h3 className="text-[20px] font-medium text-[#0F1117] dark:text-white">{user?.name} {user?.surname}</h3>
                                                <p className="text-[13px] text-[#0F1117]/40 dark:text-white/40">Kişisel hesap bilgileriniz</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {[
                                                { label: 'Ad', value: user?.name },
                                                { label: 'Soyad', value: user?.surname },
                                                { label: 'E-posta', value: user?.email },
                                                { label: 'Telefon', value: user?.phone ? formatPhoneNumber(user.phone) : 'Belirtilmemiş' },
                                            ].map((item, idx) => (
                                                <div key={idx} className="space-y-2">
                                                    <label className="text-[13px] font-medium text-[#0F1117]/60 dark:text-white/40 ml-1">{item.label}</label>
                                                    <div className="w-full px-5 py-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04] text-[15px] text-[#0F1117]/60 dark:text-white/60">
                                                        {item.value}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <div className="h-px bg-black/[0.08] dark:bg-white/[0.08]" />

                                    {/* ── Active Security Section ── */}
                                    <section className="space-y-8">
                                        <div>
                                            <h3 className="text-[18px] font-medium text-[#0F1117] dark:text-white">{hasPassword ? 'Şifre Değiştir' : 'Şifre Belirle'}</h3>
                                            <p className="text-[13px] text-[#0F1117]/40 dark:text-white/40 mt-1">
                                                {hasPassword
                                                    ? 'Hesap güvenliğiniz için şifrenizi buradan güncelleyebilirsiniz.'
                                                    : 'Hesabınızı Google ile açtınız, henüz şifreniz yok. Şifre belirlerseniz e-posta ve şifreyle de giriş yapabilirsiniz; Google ile giriş çalışmaya devam eder.'}
                                            </p>
                                        </div>

                                        <div className="p-6 rounded-[24px] bg-[#1DA1F2]/[0.05] border border-[#1DA1F2]/10 flex gap-4">
                                            <ShieldCheck className="w-6 h-6 text-[#1DA1F2] shrink-0" />
                                            <div>
                                                <h4 className="text-[15px] font-medium text-[#0F1117] dark:text-white">Güvenlik Önerisi</h4>
                                                <p className="text-[13px] text-[#0F1117]/50 dark:text-white/40 mt-1 leading-relaxed">
                                                    Şifreniz en az 6 karakter olmalı ve harf, rakam ve özel karakter içermelidir.
                                                </p>
                                            </div>
                                        </div>

                                        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
                                            {hasPassword && (
                                            <div className="space-y-2">
                                                <label className="text-[13px] font-medium text-[#0F1117]/60 dark:text-white/40 ml-1">Mevcut Şifre</label>
                                                <input
                                                    {...passwordForm.register('current_password')}
                                                    type="password"
                                                    placeholder="••••••••"
                                                    className="w-full px-5 py-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] border border-transparent focus:border-app-primary/30 focus:bg-white dark:focus:bg-[#1a1d25] outline-none transition-all text-[15px] dark:text-white"
                                                />
                                                {passwordForm.formState.errors.current_password && (
                                                    <p className="text-xs text-red-500 ml-1">{passwordForm.formState.errors.current_password.message}</p>
                                                )}
                                            </div>
                                            )}

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-[13px] font-medium text-[#0F1117]/60 dark:text-white/40 ml-1">Yeni Şifre</label>
                                                    <input
                                                        {...passwordForm.register('password')}
                                                        type="password"
                                                        placeholder="••••••••"
                                                        className="w-full px-5 py-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] border border-transparent focus:border-app-primary/30 focus:bg-white dark:focus:bg-[#1a1d25] outline-none transition-all text-[15px] dark:text-white"
                                                    />
                                                    {passwordForm.formState.errors.password && (
                                                        <p className="text-xs text-red-500 ml-1">{passwordForm.formState.errors.password.message}</p>
                                                    )}
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-[13px] font-medium text-[#0F1117]/60 dark:text-white/40 ml-1">Yeni Şifre Tekrar</label>
                                                    <input
                                                        {...passwordForm.register('password_confirmation')}
                                                        type="password"
                                                        placeholder="••••••••"
                                                        className="w-full px-5 py-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.03] border border-transparent focus:border-app-primary/30 focus:bg-white dark:focus:bg-[#1a1d25] outline-none transition-all text-[15px] dark:text-white"
                                                    />
                                                    {passwordForm.formState.errors.password_confirmation && (
                                                        <p className="text-xs text-red-500 ml-1">{passwordForm.formState.errors.password_confirmation.message}</p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="pt-4">
                                                <button
                                                    type="submit"
                                                    disabled={isSubmitting}
                                                    className="cursor-pointer px-8 py-3.5 bg-app-primary text-white rounded-full shadow-xl shadow-app-primary/20 hover:bg-app-primary/90 transition-all active:scale-[0.98] flex items-center gap-2 disabled:opacity-50"
                                                >
                                                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                                    {hasPassword ? 'Şifreyi Güncelle' : 'Şifreyi Belirle'}
                                                </button>
                                            </div>
                                        </form>
                                    </section>
                                </div>
                            )}

                            {activeTab === 'notifications' && (
                                <div className="space-y-6">
                                    <div className="p-8 rounded-[32px] bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04]">
                                        <h4 className="text-[17px] font-medium mb-6 text-[#0F1117] dark:text-white">E-posta Bildirimleri</h4>
                                        <div className="space-y-6">
                                            {[
                                                { title: 'Kira Hatırlatmaları', desc: 'Kiracılarınıza gönderilen kira hatırlatmaları hakkında bilgi alın.', enabled: true },
                                                { title: 'Sözleşme Bitişleri', desc: 'Yaklaşan sözleşme bitiş tarihleri için bildirim alın.', enabled: true },
                                                { title: 'Destek Talepleri', desc: 'Destek taleplerinize verilen yanıtlar için bildirim alın.', enabled: true },
                                            ].map((item, idx) => (
                                                <div key={idx} className="flex items-center justify-between">
                                                    <div className="flex-1 pr-8">
                                                        <p className="text-[15px] font-medium text-[#0F1117] dark:text-white">{item.title}</p>
                                                        <p className="text-[13px] text-[#0F1117]/40 dark:text-white/40 mt-1">{item.desc}</p>
                                                    </div>
                                                    <div className={cn(
                                                        "w-11 h-6 rounded-full relative cursor-pointer transition-colors duration-200",
                                                        item.enabled ? "bg-app-primary" : "bg-black/[0.1] dark:bg-white/[0.1]"
                                                    )}>
                                                        <div className={cn(
                                                            "absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200",
                                                            item.enabled ? "right-1" : "left-1"
                                                        )} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="p-8 rounded-[32px] bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.04]">
                                        <h4 className="text-[17px] font-medium mb-6 text-[#0F1117] dark:text-white">Push Bildirimleri</h4>
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <div className="flex-1 pr-8">
                                                    <p className="text-[15px] font-medium text-[#0F1117] dark:text-white">Mobil Bildirimler</p>
                                                    <p className="text-[13px] text-[#0F1117]/40 dark:text-white/40 mt-1">Uygulama içi önemli güncellemeleri anlık olarak alın.</p>
                                                </div>
                                                <div className="w-11 h-6 rounded-full bg-black/[0.1] dark:bg-white/[0.1] relative cursor-pointer">
                                                    <div className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'appearance' && (
                                <div className="space-y-8">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div
                                            onClick={() => theme !== 'light' && toggleTheme()}
                                            className={cn(
                                                "p-6 rounded-[32px] border transition-all group cursor-pointer",
                                                theme === 'light'
                                                    ? "bg-white border-app-primary shadow-lg shadow-app-primary/5"
                                                    : "bg-white border-transparent opacity-50 grayscale hover:opacity-100 hover:grayscale-0"
                                            )}
                                        >
                                            <div className="w-full h-32 rounded-2xl bg-[#F8FAFC] border border-black/[0.04] flex items-center justify-center mb-4">
                                                <div className={cn(
                                                    "w-16 h-16 rounded-full flex items-center justify-center transition-all",
                                                    theme === 'light' ? "bg-app-primary/[0.1]" : "bg-black/[0.04]"
                                                )}>
                                                    <Check className={cn("w-8 h-8 transition-all", theme === 'light' ? "text-app-primary scale-100" : "text-transparent scale-50")} />
                                                </div>
                                            </div>
                                            <span className="text-[15px] font-medium text-[#0F1117] block text-center">Aydınlık Tema</span>
                                        </div>

                                        <div
                                            onClick={() => theme !== 'dark' && toggleTheme()}
                                            className={cn(
                                                "p-6 rounded-[32px] border transition-all group cursor-pointer",
                                                theme === 'dark'
                                                    ? "bg-[#0F1117] border-app-primary shadow-lg shadow-app-primary/20"
                                                    : "bg-[#0F1117] border-transparent opacity-50 grayscale hover:opacity-100 hover:grayscale-0"
                                            )}
                                        >
                                            <div className="w-full h-32 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center mb-4">
                                                <div className={cn(
                                                    "w-16 h-16 rounded-full flex items-center justify-center transition-all",
                                                    theme === 'dark' ? "bg-app-primary/[0.2]" : "bg-white/[0.04]"
                                                )}>
                                                    <Check className={cn("w-8 h-8 transition-all", theme === 'dark' ? "text-app-primary scale-100" : "text-transparent scale-50")} />
                                                </div>
                                            </div>
                                            <span className="text-[15px] font-medium text-white block text-center">Karanlık Tema</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* ── Right Sidebar via Portal ── */}
            {portalTarget && createPortal(
                <SettingsSidebar activeTab={activeTab} onTabChange={setActiveTab} />,
                portalTarget
            )}
        </div>
    );
}
