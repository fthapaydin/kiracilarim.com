import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User as UserIcon, Phone, AlertCircle, Loader2, MessageCircleQuestion, Eye, EyeOff, ChevronRight, Sun, Moon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { useTheme } from '@/components/ThemeProvider';
import { setAuthStart, setAuthSuccess, setAuthFailure } from '@/features/auth';
import { authService } from '@/features/auth/service';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi girin'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
});

const registerSchema = z.object({
    name: z.string().min(2, 'Ad en az 2 karakter olmalıdır'),
    surname: z.string().min(2, 'Soyad en az 2 karakter olmalıdır'),
    email: z.string().email('Geçerli bir e-posta adresi girin'),
    phone: z.string().optional(),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
    confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Şifreler eşleşmiyor",
    path: ["confirmPassword"],
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

const formatPhoneNumber = (value: string) => {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, '');
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
        return `${phoneNumber.slice(0, 3)} ${phoneNumber.slice(3)}`;
    }
    if (phoneNumberLength < 9) {
        return `${phoneNumber.slice(0, 3)} ${phoneNumber.slice(3, 6)} ${phoneNumber.slice(6)}`;
    }
    return `${phoneNumber.slice(0, 3)} ${phoneNumber.slice(3, 6)} ${phoneNumber.slice(6, 8)} ${phoneNumber.slice(8, 10)}`;
};

const cleanPhoneNumber = (value: string) => value.replace(/\s/g, '');

export default function LoginPage() {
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
        } catch (err: any) {
            const data = err.response?.data;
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
        } catch (err: any) {
            const data = err.response?.data;
            const message = data?.errors?.[0] || data?.message || 'Kayıt yapılamadı. Lütfen bilgilerinizi kontrol edin.';
            dispatch(setAuthFailure(message));
        }
    };

    return (
        <div className="min-h-screen flex bg-white dark:bg-app-surface-dark transition-colors duration-500 overflow-hidden font-sans">
            {/* Left Side: Artwork & Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-[#0F1117] overflow-hidden">
                <motion.div
                    initial={{ scale: 1.1, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="absolute inset-0 z-0"
                >
                    <img
                        src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop"
                        alt="Background"
                        className="w-full h-full object-cover opacity-20 grayscale"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0F1117]/90 via-[#0F1117]/40 to-[#0F1117]/90" />
                </motion.div>

                <div className="relative z-10 flex flex-col justify-between p-16 w-full text-white">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className="flex items-center gap-6"
                    >
                        {/* Logo with subtle branding glow */}
                        <div className="relative">
                            <div className="absolute inset-0 bg-app-primary/20 blur-3xl rounded-full" />
                            <div className="relative w-16 h-16 bg-white/10 backdrop-blur-2xl rounded-2xl flex items-center justify-center border border-white/10 shadow-2xl overflow-hidden group">
                                <motion.img
                                    src="/assets/images/app_icon.png"
                                    alt="Kiranet Logo"
                                    whileHover={{ scale: 1.05 }}
                                    className="w-full h-full object-cover rounded-[14px]"
                                />
                            </div>
                        </div>

                        {/* Branding Text - High Contrast White */}
                        <div className="flex flex-col justify-center">
                            <h1 className="text-4xl font-medium tracking-tight text-white mb-0.5">
                                Kiranet
                            </h1>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] uppercase text-white/50 font-medium tracking-[0.15em]">
                                    Mülk Yönetimi
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    <div className="space-y-6 max-w-lg">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={isLogin ? 'login-text' : 'register-text'}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.5 }}
                            >
                                <h2 className="text-5xl font-medium leading-[1.1] mb-6 text-white">
                                    {isLogin ? (
                                        <>Mülklerinizi <br /><span className="text-app-primary">Zahmetsizce</span> Yönetin.</>
                                    ) : (
                                        <>Kiranet ile <br /><span className="text-app-primary">Geleceği</span> İnşa Edin.</>
                                    )}
                                </h2>
                                <p className="text-white/60 text-lg font-light leading-relaxed">
                                    {isLogin
                                        ? "Kira takibi, kiracı yönetimi ve raporlama süreçlerini tek bir platformdan kontrol edin."
                                        : "Profesyonel mülk yönetimi dünyasına adım atın. Tüm finansal süreçlerinizi otomatikleştirin."}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.1 }}
                        className="text-sm text-app-dark-subtle font-light flex items-center gap-4"
                    >
                        <span>© 2026 Kiranet.</span>
                        <div className="w-1 h-1 rounded-full bg-app-dark-subtle" />
                        <span>FatalSoft Inc.</span>
                    </motion.div>
                </div>
            </div>

            {/* Right Side: Form Container */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-16 relative overflow-y-auto">
                <div className="lg:hidden absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-app-primary/5 rounded-full blur-[100px] pointer-events-none" />
                
                {/* Theme Toggle (Top Right) */}
                <div className="absolute top-8 right-8 z-50">
                    <button 
                        onClick={toggleTheme}
                        className="p-3 rounded-2xl bg-app-light-variant dark:bg-app-dark-variant/40 border border-app-light-border dark:border-app-dark-border text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary transition-all duration-300 group shadow-sm hover:shadow-md"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                </div>

                <motion.div
                    layout
                    className="w-full max-w-md space-y-10 z-10 py-12"
                >
                    <div className="space-y-3">
                        <motion.h1
                            layout
                            className="text-3xl sm:text-4xl font-medium tracking-tight text-app-surface-onLight dark:text-app-surface-onDark"
                        >
                            {isLogin ? 'Tekrar Merhaba.' : 'Yeni Hesap Oluştur.'}
                        </motion.h1>
                        <p className="text-app-light-muted dark:text-app-dark-muted">
                            {isLogin ? 'Lütfen bilgilerinizi girerek oturum açın.' : 'Mülklerinizi akıllıca yönetmeye başlayın.'}
                        </p>
                    </div>

                    {/* Toggle Switch */}
                    <div className="flex p-1 bg-app-light-variant dark:bg-app-dark-variant/40 rounded-2xl border border-app-light-border dark:border-app-dark-border relative z-20">
                        <button
                            type="button"
                            onClick={() => { setIsLogin(true); dispatch(setAuthFailure('')); }}
                            className={cn(
                                "flex-1 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 relative cursor-pointer",
                                isLogin ? "text-white" : "text-app-light-subtle dark:text-app-dark-muted hover:text-app-primary"
                            )}
                        >
                            {isLogin && (
                                <motion.div
                                    layoutId="active-tab"
                                    className="absolute inset-0 rounded-xl shadow-lg shadow-[#1DA1F2]/20"
                                    style={{ backgroundColor: '#1DA1F2' }}
                                    transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                                />
                            )}
                            <span className="relative z-10">Giriş Yap</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => { setIsLogin(false); dispatch(setAuthFailure('')); }}
                            className={cn(
                                "flex-1 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 relative cursor-pointer",
                                !isLogin ? "text-white" : "text-app-light-subtle dark:text-app-dark-muted hover:text-app-primary"
                            )}
                        >
                            {!isLogin && (
                                <motion.div
                                    layoutId="active-tab"
                                    className="absolute inset-0 rounded-xl"
                                    style={{ backgroundColor: '#1DA1F2' }}
                                    transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                                />
                            )}
                            <span className="relative z-10 font-medium tracking-tight">Kayıt Ol</span>
                        </button>
                    </div>

                    {/* Backend Error Display */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
                                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                className="overflow-hidden"
                            >
                                <div
                                    className="p-4 rounded-2xl flex items-center gap-3 border text-[13px] font-medium leading-relaxed"
                                    style={{
                                        backgroundColor: '#FFF5F5',
                                        borderColor: '#FEB2B2',
                                        color: '#C53030'
                                    }}
                                >
                                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                    <span>{error}</span>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="mt-8">
                        <AnimatePresence mode="wait">
                            {isLogin ? (
                                <motion.form
                                    key="login-form"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                                    className="space-y-8"
                                >
                                    <div className="space-y-6">
                                        {/* Email */}
                                        <div className="space-y-2.5">
                                            <label className={cn(
                                                "text-xs font-medium uppercase tracking-wider ml-1 transition-colors",
                                                loginForm.formState.errors.email ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                            )}>E-posta</label>
                                            <div className="relative group">
                                                <input
                                                    {...loginForm.register('email')}
                                                    type="email"
                                                    placeholder="fatalsoft.inc@gmail.com"
                                                    className={cn(
                                                        "w-full px-5 py-4 rounded-2xl border transition-all duration-300 outline-none text-[15px] bg-app-light-variant dark:bg-app-dark-variant/50 border-app-light-border dark:border-app-dark-border focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5 font-normal placeholder:text-app-light-muted/50 dark:placeholder:text-app-dark-muted/30",
                                                        loginForm.formState.errors.email && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                                    )}
                                                />
                                                <Mail className={cn(
                                                    "absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors",
                                                    loginForm.formState.errors.email ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle group-focus-within:text-app-primary"
                                                )} />
                                            </div>
                                            {loginForm.formState.errors.email && (
                                                <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-[#E0245E] font-medium ml-1 mt-1.5 flex items-center gap-1.5">
                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                    {loginForm.formState.errors.email.message}
                                                </motion.p>
                                            )}
                                        </div>

                                        {/* Password */}
                                        <div className="space-y-2.5">
                                            <div className="flex items-center justify-between ml-1">
                                                <label className={cn(
                                                    "text-xs font-medium uppercase tracking-wider transition-colors",
                                                    loginForm.formState.errors.password ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                                )}>Şifre</label>
                                                <Link to="/forgot-password" className="text-xs text-app-primary hover:underline font-medium">Şifremi Unuttum?</Link>
                                            </div>
                                            <div className="relative group">
                                                <input
                                                    {...loginForm.register('password')}
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="••••••••"
                                                    className={cn(
                                                        "w-full px-5 py-4 rounded-2xl border transition-all duration-300 outline-none text-[15px] bg-app-light-variant dark:bg-app-dark-variant/50 border-app-light-border dark:border-app-dark-border focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                                        loginForm.formState.errors.password && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                                    )}
                                                />
                                                <button type="button" onClick={() => setShowPassword(!showPassword)} className={cn(
                                                    "absolute right-5 top-1/2 -translate-y-1/2 transition-colors",
                                                    loginForm.formState.errors.password ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary"
                                                )}>
                                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                            {loginForm.formState.errors.password && (
                                                <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-[#E0245E] font-medium ml-1 mt-1.5 flex items-center gap-1.5">
                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                    {loginForm.formState.errors.password.message}
                                                </motion.p>
                                            )}
                                        </div>
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                        type="submit"
                                        disabled={loading || !loginForm.formState.isValid}
                                        style={{ backgroundColor: '#1DA1F2', color: '#FFFFFF' }}
                                        className="w-full cursor-pointer py-4 rounded-2xl font-medium transition-all duration-300 text-base flex items-center justify-center gap-2 shadow-xl shadow-[#1DA1F2]/20 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Oturum Aç <ChevronRight className="w-4 h-4" /></>}
                                    </motion.button>
                                </motion.form>
                            ) : (
                                <motion.form
                                    key="register-form"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                                    className="space-y-5"
                                >
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className={cn(
                                                "text-xs font-medium uppercase ml-1",
                                                registerForm.formState.errors.name ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                            )}>Ad</label>
                                            <input {...registerForm.register('name')} placeholder="Ad" className={cn(
                                                "w-full px-5 py-3.5 rounded-2xl border bg-app-light-variant dark:bg-app-dark-variant/50 outline-none transition-all",
                                                registerForm.formState.errors.name ? "border-app-semantic-error" : "border-app-light-border dark:border-app-dark-border focus:border-app-primary"
                                            )} />
                                            {registerForm.formState.errors.name && (
                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-[#E0245E] font-medium ml-1">
                                                    {registerForm.formState.errors.name.message}
                                                </motion.p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <label className={cn(
                                                "text-xs font-medium uppercase ml-1",
                                                registerForm.formState.errors.surname ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                            )}>Soyad</label>
                                            <input {...registerForm.register('surname')} placeholder="Soyad" className={cn(
                                                "w-full px-5 py-3.5 rounded-2xl border bg-app-light-variant dark:bg-app-dark-variant/50 outline-none transition-all",
                                                registerForm.formState.errors.surname ? "border-app-semantic-error" : "border-app-light-border dark:border-app-dark-border focus:border-app-primary"
                                            )} />
                                            {registerForm.formState.errors.surname && (
                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-[#E0245E] font-medium ml-1">
                                                    {registerForm.formState.errors.surname.message}
                                                </motion.p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className={cn(
                                            "text-xs font-medium uppercase ml-1",
                                            registerForm.formState.errors.email ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                        )}>E-posta</label>
                                        <input {...registerForm.register('email')} type="email" placeholder="fatalsoft.inc@gmail.com" className={cn(
                                            "w-full px-5 py-3.5 rounded-2xl border bg-app-light-variant dark:bg-app-dark-variant/50 outline-none transition-all",
                                            registerForm.formState.errors.email ? "border-app-semantic-error" : "border-app-light-border dark:border-app-dark-border focus:border-app-primary"
                                        )} />
                                        {registerForm.formState.errors.email && (
                                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-[#E0245E] font-medium ml-1">
                                                {registerForm.formState.errors.email.message}
                                            </motion.p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className={cn(
                                            "text-xs font-medium uppercase ml-1",
                                            registerForm.formState.errors.phone ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                        )}>Telefon</label>
                                        <div className="relative">
                                            <input
                                                {...registerForm.register('phone')}
                                                type="tel"
                                                placeholder="5XX XXX XX XX"
                                                onChange={(e) => {
                                                    const formatted = formatPhoneNumber(e.target.value);
                                                    registerForm.setValue('phone', formatted.slice(0, 13));
                                                }}
                                                className={cn(
                                                    "w-full px-5 py-3.5 rounded-2xl border bg-app-light-variant dark:bg-app-dark-variant/50 outline-none transition-all",
                                                    registerForm.formState.errors.phone ? "border-app-semantic-error" : "border-app-light-border dark:border-app-dark-border focus:border-app-primary"
                                                )}
                                            />
                                            <Phone className={cn(
                                                "absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4",
                                                registerForm.formState.errors.phone ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                            )} />
                                        </div>
                                        {registerForm.formState.errors.phone && (
                                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-[#E0245E] font-medium ml-1">
                                                {registerForm.formState.errors.phone.message}
                                            </motion.p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className={cn(
                                            "text-xs font-medium uppercase ml-1",
                                            registerForm.formState.errors.password ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                        )}>Şifre</label>
                                        <div className="relative group">
                                            <input
                                                {...registerForm.register('password')}
                                                type={showPassword ? 'text' : 'password'}
                                                placeholder="••••••••"
                                                className={cn(
                                                    "w-full px-5 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px] bg-app-light-variant dark:bg-app-dark-variant/50 border-app-light-border dark:border-app-dark-border focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                                    registerForm.formState.errors.password && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                                )}
                                            />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className={cn(
                                                "absolute right-5 top-1/2 -translate-y-1/2 transition-colors",
                                                registerForm.formState.errors.password ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary"
                                            )}>
                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        {registerForm.formState.errors.password && (
                                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-[#E0245E] font-medium ml-1">
                                                {registerForm.formState.errors.password.message}
                                            </motion.p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className={cn(
                                            "text-xs font-medium uppercase ml-1",
                                            registerForm.formState.errors.confirmPassword ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                        )}>Şifre Tekrar</label>
                                        <div className="relative group">
                                            <input
                                                {...registerForm.register('confirmPassword')}
                                                type={showPassword ? 'text' : 'password'}
                                                placeholder="••••••••"
                                                className={cn(
                                                    "w-full px-5 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px] bg-app-light-variant dark:bg-app-dark-variant/50 border-app-light-border dark:border-app-dark-border focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                                    registerForm.formState.errors.confirmPassword && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                                )}
                                            />
                                        </div>
                                        {registerForm.formState.errors.confirmPassword && (
                                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-[#E0245E] font-medium ml-1">
                                                {registerForm.formState.errors.confirmPassword.message}
                                            </motion.p>
                                        )}
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                        type="submit"
                                        disabled={loading || !registerForm.formState.isValid}
                                        style={{ backgroundColor: '#1DA1F2', color: '#FFFFFF' }}
                                        className="w-full py-4 rounded-2xl transition-all duration-300 text-base flex items-center justify-center gap-2 shadow-xl shadow-[#1DA1F2]/20 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed mt-4"
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Hesap Oluştur <ChevronRight className="w-4 h-4" /></>}
                                    </motion.button>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="pt-8 flex flex-col items-center gap-6">
                        <button onClick={() => window.location.href = 'mailto:fatalsoft.inc@gmail.com'} className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-app-light-border dark:border-app-dark-border text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary transition-all duration-300 text-[13px] font-medium">
                            <MessageCircleQuestion className="w-4 h-4" /> Teknik Destek
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
