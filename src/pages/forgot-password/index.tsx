import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, AlertCircle, Loader2, MessageCircleQuestion, Eye, EyeOff, ChevronRight, ArrowLeft, KeySquare, Sun, Moon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { useTheme } from '@/components/ThemeProvider';
import { setAuthStart, setAuthSuccess, setAuthFailure } from '@/features/auth';
import { authService } from '@/features/auth/service';

const emailSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi girin'),
});

const resetSchema = z.object({
    code: z.string().length(5, 'Doğrulama kodu 5 karakter olmalıdır'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
    confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Şifreler eşleşmiyor",
    path: ["confirmPassword"],
});

type EmailFormValues = z.infer<typeof emailSchema>;
type ResetFormValues = z.infer<typeof resetSchema>;

export default function ForgotPasswordPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { loading, error } = useAppSelector((state) => state.auth);
    const { theme, toggleTheme } = useTheme();
    const [step, setStep] = useState<'email' | 'reset'>('email');
    const [userEmail, setUserEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const emailForm = useForm<EmailFormValues>({
        resolver: zodResolver(emailSchema),
    });

    const resetForm = useForm<ResetFormValues>({
        resolver: zodResolver(resetSchema),
        mode: 'onChange'
    });

    const onRequestCode = async (data: EmailFormValues) => {
        try {
            dispatch(setAuthStart());
            await authService.forgotPassword(data.email);
            dispatch(setAuthFailure('')); // Clear error
            setUserEmail(data.email);
            setStep('reset');
        } catch (err: any) {
            const data = err.response?.data;
            const message = data?.errors?.[0] || data?.message || 'Kod gönderilemedi. Lütfen e-postanızı kontrol edin.';
            dispatch(setAuthFailure(message));
        } finally {
            // We keep loading false manually if needed, but setAuthStart handles it
        }
    };

    const onResetPassword = async (data: ResetFormValues) => {
        try {
            dispatch(setAuthStart());
            const result = await authService.resetPassword({
                email: userEmail,
                verification_code: data.code,
                password: data.password,
                password_confirmation: data.confirmPassword
            });
            dispatch(setAuthSuccess(result));
            navigate('/');
        } catch (err: any) {
            const data = err.response?.data;
            const message = data?.errors?.[0] || data?.message || 'Şifre sıfırlanamadı. Lütfen kodu kontrol edin.';
            dispatch(setAuthFailure(message));
        }
    };

    return (
        <div className="min-h-screen flex bg-white dark:bg-app-surface-dark transition-colors duration-500 overflow-hidden font-sans">
            {/* Left Side: Artwork (Matching Login) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-[#0F1117] overflow-hidden">
                <motion.div
                    initial={{ scale: 1.1, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="absolute inset-0 z-0"
                >
                    <img
                        src="https://images.unsplash.com/photo-1554224155-1696413565d3?q=80&w=2070&auto=format&fit=crop"
                        alt="Background"
                        className="w-full h-full object-cover opacity-20 grayscale"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0F1117]/90 via-[#0F1117]/40 to-[#0F1117]/90" />
                </motion.div>

                <div className="relative z-10 flex flex-col justify-between p-16 w-full text-white">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                    >
                        <div className="flex items-center gap-3 mb-12">
                            <div className="w-10 h-10 bg-[#1DA1F2] rounded-xl flex items-center justify-center shadow-lg shadow-[#1DA1F2]/20">
                                <KeySquare className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-2xl font-medium tracking-tight">Kiranet</span>
                        </div>
                        <h2 className="text-5xl font-medium leading-[1.1] mb-6 tracking-tight">
                            Erişimi <br /> <span className="text-[#1DA1F2]">Yeniden</span> Sağlayın.
                        </h2>
                        <p className="text-lg text-white/50 max-w-md leading-relaxed font-light">
                            Şifrenizi güvenli bir şekilde sıfırlayın ve mülk yönetiminize kaldığınız yerden devam edin.
                        </p>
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
                        <Link to="/login" className="flex items-center gap-2 text-sm font-medium text-app-light-subtle dark:text-app-dark-muted hover:text-app-primary transition-colors mb-6 group w-fit">
                            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Geri Dön
                        </Link>
                        <motion.h1
                            layout
                            className="text-3xl sm:text-4xl font-medium tracking-tight text-app-surface-onLight dark:text-app-surface-onDark"
                        >
                            {step === 'email' ? 'Şifremi Unuttum' : 'Yeni Şifre Belirle'}
                        </motion.h1>
                        <p className="text-app-light-muted dark:text-app-dark-muted">
                            {step === 'email'
                                ? 'Kayıtlı e-posta adresinizi girin, size bir doğrulama kodu gönderelim.'
                                : `${userEmail} adresine gönderilen kodu girerek yeni şifrenizi belirleyin.`}
                        </p>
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
                            {step === 'email' ? (
                                <motion.form
                                    key="email-step"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    onSubmit={emailForm.handleSubmit(onRequestCode)}
                                    className="space-y-8"
                                >
                                    <div className="space-y-6">
                                        <div className="space-y-2.5">
                                            <label className="text-xs font-medium uppercase tracking-wider ml-1 text-app-light-subtle dark:text-app-dark-subtle">E-posta</label>
                                            <div className="relative group">
                                                <input
                                                    {...emailForm.register('email')}
                                                    type="email"
                                                    placeholder="fatalsoft.inc@gmail.com"
                                                    className="w-full px-5 py-4 rounded-2xl border transition-all duration-300 outline-none text-[15px] bg-app-light-variant dark:bg-app-dark-variant/50 border-app-light-border dark:border-app-dark-border focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5 text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted"
                                                />
                                                <Mail className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-app-light-subtle dark:text-app-dark-subtle group-focus-within:text-app-primary transition-colors" />
                                            </div>
                                            {emailForm.formState.errors.email && (
                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-[#E0245E] font-medium ml-1 mt-1.5 flex items-center gap-1.5">
                                                    <AlertCircle className="w-3.5 h-3.5" /> {emailForm.formState.errors.email.message}
                                                </motion.p>
                                            )}
                                        </div>
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                        type="submit"
                                        disabled={loading || !emailForm.formState.isValid}
                                        style={{ backgroundColor: '#1DA1F2', color: '#FFFFFF' }}
                                        className="w-full py-4 rounded-2xl transition-all duration-300 text-base flex items-center justify-center gap-2 shadow-xl shadow-[#1DA1F2]/20 disabled:opacity-50 disabled:grayscale mt-2"
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Kod Gönder <ChevronRight className="w-4 h-4" /></>}
                                    </motion.button>
                                </motion.form>
                            ) : (
                                <motion.form
                                    key="reset-step"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    onSubmit={resetForm.handleSubmit(onResetPassword)}
                                    className="space-y-6"
                                >
                                    <div className="space-y-5">
                                        {/* Verification Code */}
                                        <div className="space-y-2.5">
                                            <label className="text-xs font-medium uppercase tracking-wider ml-1 text-app-light-subtle dark:text-app-dark-subtle">Doğrulama Kodu</label>
                                            <input
                                                {...resetForm.register('code')}
                                                type="text"
                                                maxLength={5}
                                                placeholder="00000"
                                                className="w-full px-5 py-4 rounded-2xl border transition-all duration-300 outline-none text-[15px] bg-app-light-variant dark:bg-app-dark-variant/50 border-app-light-border dark:border-app-dark-border focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5 text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted text-center tracking-[0.5em] font-bold"
                                            />
                                        </div>

                                        {/* New Password */}
                                        <div className="space-y-2.5">
                                            <label className="text-xs font-medium uppercase tracking-wider ml-1 text-app-light-subtle dark:text-app-dark-subtle">Yeni Şifre</label>
                                            <div className="relative group">
                                                <input
                                                    {...resetForm.register('password')}
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="••••••••"
                                                    className="w-full px-5 py-4 rounded-2xl border transition-all duration-300 outline-none text-[15px] bg-app-light-variant dark:bg-app-dark-variant/50 border-app-light-border dark:border-app-dark-border focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5 text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted"
                                                />
                                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-1/2 -translate-y-1/2 text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary transition-colors">
                                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Confirm New Password */}
                                        <div className="space-y-2.5">
                                            <label className="text-xs font-medium uppercase tracking-wider ml-1 text-app-light-subtle dark:text-app-dark-subtle">Yeni Şifre Tekrar</label>
                                            <div className="relative group">
                                                <input
                                                    {...resetForm.register('confirmPassword')}
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="••••••••"
                                                    className="w-full px-5 py-4 rounded-2xl border transition-all duration-300 outline-none text-[15px] bg-app-light-variant dark:bg-app-dark-variant/50 border-app-light-border dark:border-app-dark-border focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5 text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted"
                                                />
                                            </div>
                                            {resetForm.formState.errors.confirmPassword && (
                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-[#E0245E] font-medium ml-1 mt-1.5 flex items-center gap-1.5">
                                                    <AlertCircle className="w-3.5 h-3.5" /> {resetForm.formState.errors.confirmPassword.message}
                                                </motion.p>
                                            )}
                                        </div>
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                        type="submit"
                                        disabled={loading || !resetForm.formState.isValid}
                                        style={{ backgroundColor: '#1DA1F2', color: '#FFFFFF' }}
                                        className="w-full py-4 rounded-2xl transition-all duration-300 text-base flex items-center justify-center gap-2 shadow-xl shadow-[#1DA1F2]/20 disabled:opacity-50 disabled:grayscale mt-2"
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Şifreyi Güncelle <ChevronRight className="w-4 h-4" /></>}
                                    </motion.button>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="pt-8 flex flex-col items-center gap-6 border-t border-app-light-border dark:border-app-dark-border">
                        <button onClick={() => window.location.href = 'mailto:fatalsoft.inc@gmail.com'} className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-app-light-border dark:border-app-dark-border text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary transition-all duration-300 text-[13px] font-medium">
                            <MessageCircleQuestion className="w-4 h-4" /> Teknik Destek
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
