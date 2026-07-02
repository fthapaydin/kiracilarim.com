import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail, AlertCircle, Loader2, Eye, EyeOff, ChevronRight,
    Sun, Moon, Phone, MessageCircleQuestion, TrendingUp, Users, Zap
} from 'lucide-react';
import { useAppDispatch, useAppSelector, usePageTitle } from '@/hooks';
import { useTheme } from '@/components/ThemeProvider';
import { setAuthStart, setAuthSuccess, setAuthFailure } from '@/features/auth';
import { authService } from '@/features/auth/service';
import { cn, formatPhoneNumber, cleanPhoneNumber } from '@/lib/utils';
import { loginSchema, registerSchema, LoginFormValues, RegisterFormValues } from '@/types/auth';

// ─── Animated Floating Orb ───────────────────────────────────────────────────
function FloatingOrb({ size, color, x, y, delay, blur }: {
    size: number; color: string; x: string; y: string; delay: number; blur: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{
                opacity: [0, 0.6, 0.4, 0.6],
                scale: [0.6, 1, 0.9, 1],
                x: [0, 15, -10, 0],
                y: [0, -20, 10, 0],
            }}
            transition={{
                duration: 12,
                delay,
                repeat: Infinity,
                ease: "easeInOut"
            }}
            className="absolute rounded-full pointer-events-none"
            style={{
                width: size,
                height: size,
                background: color,
                left: x,
                top: y,
                filter: `blur(${blur}px)`,
            }}
        />
    );
}

// ─── Glass Stat Card ─────────────────────────────────────────────────────────
function GlassStatCard({ value, label, icon: Icon, delay }: {
    value: string; label: string; icon: React.ElementType; delay: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex items-center gap-3.5 px-5 py-4 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/[0.08] shadow-lg shadow-black/5"
        >
            <div className="w-10 h-10 rounded-xl bg-white/[0.08] flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-app-primary" />
            </div>
            <div>
                <p className="text-[20px] font-medium text-white leading-none">{value}</p>
                <p className="text-[11px] text-white/40 mt-1">{label}</p>
            </div>
        </motion.div>
    );
}

// ─── Branding Panel ──────────────────────────────────────────────────────────
function BrandingPanel({ isLogin }: { isLogin: boolean }) {
    return (
        <div className="hidden lg:flex lg:w-[46%] relative overflow-hidden">
            {/* ─── Abstract Mesh Gradient Background ─── */}
            <div className="absolute inset-0 bg-[#080B12]" />

            {/* Animated Orbs */}
            <FloatingOrb size={500} color="radial-gradient(circle, rgba(29,161,242,0.18) 0%, transparent 70%)" x="-10%" y="-15%" delay={0} blur={80} />
            <FloatingOrb size={400} color="radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 70%)" x="55%" y="50%" delay={2} blur={90} />
            <FloatingOrb size={350} color="radial-gradient(circle, rgba(16,185,129,0.10) 0%, transparent 70%)" x="20%" y="70%" delay={4} blur={70} />
            <FloatingOrb size={200} color="radial-gradient(circle, rgba(29,161,242,0.12) 0%, transparent 70%)" x="70%" y="10%" delay={1} blur={60} />

            {/* Grid Pattern Overlay */}
            <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                    backgroundSize: '60px 60px',
                }}
            />

            {/* Content */}
            <div className="relative z-10 flex flex-col justify-between p-14 w-full text-white">
                {/* Logo */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="flex items-center gap-4"
                >
                    <div className="relative">
                        <div className="absolute inset-0 bg-app-primary/30 blur-2xl rounded-full" />
                        <div className="relative w-12 h-12 bg-white/[0.08] backdrop-blur-2xl rounded-2xl flex items-center justify-center border border-white/[0.1] shadow-2xl overflow-hidden">
                            <motion.img
                                src="/assets/images/app_icon.png"
                                alt="Kiranet Logo"
                                whileHover={{ scale: 1.04 }}
                                className="w-full h-full object-cover rounded-xl"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-[22px] font-medium text-white leading-none">Kiranet</h1>
                        <span className="text-[9px] uppercase text-white/30 font-medium mt-1">Mülk Yönetimi</span>
                    </div>
                </motion.div>

                {/* Hero Section */}
                <div className="space-y-10 -mt-8">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={isLogin ? 'login-hero' : 'register-hero'}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -30 }}
                            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
                            className="space-y-5"
                        >
                            <h2 className="text-[46px] font-medium leading-[1.05] text-white">
                                {isLogin ? (
                                    <>Mülklerinizi <br />
                                        <span className="bg-gradient-to-r from-app-primary via-[#8B5CF6] to-app-primary bg-clip-text text-transparent bg-[length:200%_100%] animate-[gradient-shift_4s_ease-in-out_infinite]">
                                            Zahmetsizce
                                        </span>
                                        <br />Yönetin.
                                    </>
                                ) : (
                                    <>Kiranet ile <br />
                                        <span className="bg-gradient-to-r from-app-primary via-[#10B981] to-app-primary bg-clip-text text-transparent bg-[length:200%_100%] animate-[gradient-shift_4s_ease-in-out_infinite]">
                                            Geleceği
                                        </span>
                                        <br />İnşa Edin.
                                    </>
                                )}
                            </h2>
                            <p className="text-white/40 text-[15px] font-normal leading-relaxed max-w-[340px]">
                                {isLogin
                                    ? "Kira takibi, kiracı yönetimi ve raporlama süreçlerini tek bir platformdan kontrol edin."
                                    : "Profesyonel mülk yönetimi dünyasına adım atın. Tüm finansal süreçlerinizi otomatikleştirin."}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    className="flex items-center gap-3 text-[11px] text-white/20"
                >
                    <span>© 2026 Kiranet.</span>
                    <div className="w-[3px] h-[3px] rounded-full bg-white/15" />
                    <span>FatalSoft Inc.</span>
                </motion.div>
            </div>

            {/* Decorative corner accent */}
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="absolute top-8 right-8 w-24 h-24 pointer-events-none"
            >
                <div className="w-full h-full rounded-3xl border border-white/[0.06] rotate-12" />
                <div className="absolute inset-2 rounded-2xl border border-white/[0.04] rotate-6" />
            </motion.div>
        </div>
    );
}

// ─── Form Input Component ────────────────────────────────────────────────────
function FormInput({
    label,
    error,
    icon: Icon,
    children,
}: {
    label: string;
    error?: string;
    icon?: React.ElementType;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-2">
            <label className={cn(
                "text-[11px] font-medium uppercase tracking-wider ml-1 transition-colors",
                error ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
            )}>{label}</label>
            <div className="relative group">
                {children}
                {Icon && (
                    <Icon className={cn(
                        "absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] transition-colors pointer-events-none",
                        error
                            ? "text-app-semantic-error"
                            : "text-app-light-muted/50 dark:text-app-dark-subtle group-focus-within:text-app-primary"
                    )} />
                )}
            </div>
            <AnimatePresence>
                {error && (
                    <motion.p
                        initial={{ opacity: 0, y: -4, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -4, height: 0 }}
                        className="text-[11px] text-app-semantic-error font-medium ml-1 flex items-center gap-1.5"
                    >
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        {error}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─── Input Style ─────────────────────────────────────────────────────────────
const inputCls = (hasError: boolean) => cn(
    "w-full px-4 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px]",
    "bg-black/[0.02] dark:bg-white/[0.04]",
    "border-black/[0.06] dark:border-white/[0.08]",
    "focus:border-app-primary dark:focus:border-app-primary focus:ring-[3px] focus:ring-app-primary/[0.08]",
    "text-app-surface-onLight dark:text-app-surface-onDark",
    "placeholder:text-app-light-muted/40 dark:placeholder:text-app-dark-muted/30",
    hasError && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/[0.08]"
);

export default function LoginPage() {
    usePageTitle("Giriş Yap");
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { loading, error } = useAppSelector((state) => state.auth);
    const { theme, toggleTheme } = useTheme();
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);

    const loginForm = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
    });

    const registerForm = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
    });

    const onLoginSubmit = async (data: LoginFormValues) => {
        try {
            dispatch(setAuthStart());
            const result = await authService.login(data.email, data.password);
            dispatch(setAuthSuccess(result));
            navigate('/');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { errors?: string[], message?: string } } };
            const data = error.response?.data;
            const message = data?.errors?.[0] || data?.message || 'Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.';
            dispatch(setAuthFailure(message));
        }
    };

    const onRegisterSubmit = async (data: RegisterFormValues) => {
        try {
            dispatch(setAuthStart());
            const result = await authService.register({
                name: data.name,
                surname: data.surname,
                email: data.email,
                phone: cleanPhoneNumber(data.phone || ''),
                password: data.password,
                password_confirmation: data.confirmPassword
            });
            dispatch(setAuthSuccess(result));
            navigate('/');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { errors?: string[], message?: string } } };
            const data = error.response?.data;
            const message = data?.errors?.[0] || data?.message || 'Kayıt yapılamadı. Lütfen bilgilerinizi kontrol edin.';
            dispatch(setAuthFailure(message));
        }
    };

    return (
        <div className="min-h-screen flex bg-white dark:bg-app-surface-dark transition-colors duration-500 overflow-hidden font-sans">

            {/* ─── Left Panel: Branding ─────────────────────────────── */}
            <BrandingPanel isLogin={isLogin} />

            {/* ─── Right Panel: Form Container ─────────────────────── */}
            <div className="w-full lg:w-[54%] flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto">
                {/* Background Glow (mobile) */}
                <div className="lg:hidden absolute top-[-8%] right-[-8%] w-[45%] h-[45%] bg-app-primary/[0.04] rounded-full blur-[100px] pointer-events-none" />

                {/* Theme Toggle */}
                <div className="absolute top-6 right-6 z-50">
                    <button
                        onClick={toggleTheme}
                        className={cn(
                            "p-2.5 rounded-xl transition-all duration-300",
                            "bg-black/[0.03] dark:bg-white/[0.05]",
                            "border border-black/[0.04] dark:border-white/[0.06]",
                            "text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary",
                            "hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                        )}
                    >
                        {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
                    </button>
                </div>

                {/* Mobile Logo */}
                <div className="lg:hidden absolute top-6 left-6 z-50">
                    <Link to="/landing" className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl overflow-hidden border border-black/[0.06] dark:border-white/[0.08] shadow-sm">
                            <img src="/assets/images/app_icon.png" alt="Kiranet" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[16px] font-medium text-app-surface-onLight dark:text-app-surface-onDark">Kiranet</span>
                    </Link>
                </div>

                <motion.div layout className="w-full max-w-[420px] space-y-8 z-10 py-16 lg:py-8">
                    {/* Header */}
                    <div className="space-y-2">
                        <motion.h1
                            layout
                            className="text-[30px] sm:text-[34px] font-medium text-app-surface-onLight dark:text-app-surface-onDark leading-tight"
                        >
                            {isLogin ? 'Tekrar Merhaba.' : 'Yeni Hesap Oluştur.'}
                        </motion.h1>
                        <p className="text-[15px] text-app-light-muted dark:text-app-dark-muted font-normal">
                            {isLogin ? 'Lütfen bilgilerinizi girerek oturum açın.' : 'Mülklerinizi akıllıca yönetmeye başlayın.'}
                        </p>
                    </div>

                    {/* Tab Toggle */}
                    <div className="flex p-1 bg-black/[0.03] dark:bg-white/[0.04] rounded-full border border-black/[0.03] dark:border-white/[0.04] relative">
                        {[true, false].map((loginMode) => (
                            <button
                                key={String(loginMode)}
                                type="button"
                                onClick={() => { setIsLogin(loginMode); dispatch(setAuthFailure('')); }}
                                className={cn(
                                    "flex-1 py-2.5 text-[13px] rounded-full transition-all duration-300 relative cursor-pointer font-medium",
                                    isLogin === loginMode
                                        ? "bg-white dark:bg-app-primary text-app-surface-onLight dark:text-white shadow-sm"
                                        : "text-app-light-muted dark:text-app-dark-subtle hover:text-app-primary"
                                )}
                            >
                                {loginMode ? 'Giriş Yap' : 'Kayıt Ol'}
                            </button>
                        ))}
                    </div>

                    {/* Error Display */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="p-3.5 rounded-2xl flex items-center gap-3 border text-[13px] font-medium bg-app-semantic-error/[0.06] border-app-semantic-error/20 text-app-semantic-error">
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                    <span>{error}</span>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Forms */}
                    <AnimatePresence mode="wait">
                        {isLogin ? (
                            /* ─── Login Form ─── */
                            <motion.form
                                key="login-form"
                                initial={{ opacity: 0, x: -16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 16 }}
                                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                                onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                                className="space-y-6"
                            >
                                <FormInput label="E-posta" error={loginForm.formState.errors.email?.message} icon={Mail}>
                                    <input
                                        {...loginForm.register('email')}
                                        type="email"
                                        placeholder="ornek@email.com"
                                        className={inputCls(!!loginForm.formState.errors.email)}
                                    />
                                </FormInput>

                                <FormInput label="Şifre" error={loginForm.formState.errors.password?.message}>
                                    <input
                                        {...loginForm.register('password')}
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        className={inputCls(!!loginForm.formState.errors.password)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className={cn(
                                            "absolute right-4 top-1/2 -translate-y-1/2 transition-colors",
                                            loginForm.formState.errors.password
                                                ? "text-app-semantic-error"
                                                : "text-app-light-muted/50 dark:text-app-dark-subtle hover:text-app-primary"
                                        )}
                                    >
                                        {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                                    </button>
                                </FormInput>

                                <div className="flex justify-end">
                                    <Link
                                        to="/forgot-password"
                                        className="text-[13px] text-app-primary hover:underline underline-offset-4 font-medium"
                                    >
                                        Şifremi Unuttum?
                                    </Link>
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.005 }}
                                    whileTap={{ scale: 0.995 }}
                                    type="submit"
                                    disabled={loading || !loginForm.formState.isValid}
                                    className={cn(
                                        "w-full py-3.5 rounded-2xl font-medium transition-all duration-300 text-[15px] flex items-center justify-center gap-2 cursor-pointer",
                                        "bg-app-primary hover:bg-app-primary-variant text-white",
                                        "shadow-lg shadow-app-primary/20",
                                        "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                                    )}
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Oturum Aç <ChevronRight className="w-4 h-4" /></>}
                                </motion.button>
                            </motion.form>
                        ) : (
                            /* ─── Register Form ─── */
                            <motion.form
                                key="register-form"
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -16 }}
                                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                                onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                                className="space-y-5"
                            >
                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="Ad" error={registerForm.formState.errors.name?.message}>
                                        <input
                                            {...registerForm.register('name')}
                                            placeholder="Ad"
                                            className={inputCls(!!registerForm.formState.errors.name)}
                                        />
                                    </FormInput>
                                    <FormInput label="Soyad" error={registerForm.formState.errors.surname?.message}>
                                        <input
                                            {...registerForm.register('surname')}
                                            placeholder="Soyad"
                                            className={inputCls(!!registerForm.formState.errors.surname)}
                                        />
                                    </FormInput>
                                </div>

                                <FormInput label="E-posta" error={registerForm.formState.errors.email?.message} icon={Mail}>
                                    <input
                                        {...registerForm.register('email')}
                                        type="email"
                                        placeholder="ornek@email.com"
                                        className={inputCls(!!registerForm.formState.errors.email)}
                                    />
                                </FormInput>

                                <FormInput label="Telefon (Opsiyonel)" error={registerForm.formState.errors.phone?.message} icon={Phone}>
                                    <input
                                        {...registerForm.register('phone')}
                                        type="tel"
                                        placeholder="0(5XX) XXX XX XX"
                                        onChange={(e) => {
                                            const formatted = formatPhoneNumber(e.target.value);
                                            registerForm.setValue('phone', formatted.slice(0, 16));
                                        }}
                                        className={inputCls(!!registerForm.formState.errors.phone)}
                                    />
                                </FormInput>

                                <FormInput label="Şifre" error={registerForm.formState.errors.password?.message}>
                                    <input
                                        {...registerForm.register('password')}
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        className={inputCls(!!registerForm.formState.errors.password)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className={cn(
                                            "absolute right-4 top-1/2 -translate-y-1/2 transition-colors",
                                            registerForm.formState.errors.password
                                                ? "text-app-semantic-error"
                                                : "text-app-light-muted/50 dark:text-app-dark-subtle hover:text-app-primary"
                                        )}
                                    >
                                        {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                                    </button>
                                </FormInput>

                                <FormInput label="Şifre Tekrar" error={registerForm.formState.errors.confirmPassword?.message}>
                                    <input
                                        {...registerForm.register('confirmPassword')}
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        className={inputCls(!!registerForm.formState.errors.confirmPassword)}
                                    />
                                </FormInput>

                                <motion.button
                                    whileHover={{ scale: 1.005 }}
                                    whileTap={{ scale: 0.995 }}
                                    type="submit"
                                    disabled={loading || !registerForm.formState.isValid}
                                    className={cn(
                                        "w-full py-3.5 rounded-2xl font-medium transition-all duration-300 text-[15px] flex items-center justify-center gap-2 cursor-pointer mt-1",
                                        "bg-app-primary hover:bg-app-primary-variant text-white",
                                        "shadow-lg shadow-app-primary/20",
                                        "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                                    )}
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Hesap Oluştur <ChevronRight className="w-4 h-4" /></>}
                                </motion.button>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    {/* Footer */}
                    <div className="pt-4 flex flex-col items-center gap-4">
                        <div className="w-full h-[1px] bg-black/[0.04] dark:bg-white/[0.04]" />
                        <button
                            onClick={() => window.location.href = 'mailto:fatalsoft.inc@gmail.com'}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 text-[13px] font-medium cursor-pointer",
                                "border border-black/[0.06] dark:border-white/[0.06]",
                                "text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary",
                                "hover:border-app-primary/30 hover:bg-app-primary/[0.03]"
                            )}
                        >
                            <MessageCircleQuestion className="w-3.5 h-3.5" /> Teknik Destek
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
