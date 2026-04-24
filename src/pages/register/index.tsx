import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { User as UserIcon, Mail, Lock, Phone, AlertCircle, Loader2, ArrowLeft, Eye, EyeOff, ChevronRight, Sun, Moon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { useTheme } from '@/components/ThemeProvider';
import { setAuthStart, setAuthSuccess, setAuthFailure } from '@/features/auth';
import { authService } from '@/features/auth/service';
import { cn } from '@/lib/utils';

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

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { loading, error } = useAppSelector((state) => state.auth);
    const { theme, toggleTheme } = useTheme();
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit = async (data: RegisterFormValues) => {
        try {
            dispatch(setAuthStart());
            const result = await authService.register({
                name: data.name,
                surname: data.surname,
                email: data.email,
                phone: data.phone,
                password: data.password,
                password_confirmation: data.confirmPassword
            });
            dispatch(setAuthSuccess(result));
            navigate('/');
        } catch (err: any) {
            const message = err.response?.data?.message || 'Kayıt yapılamadı. Lütfen bilgilerinizi kontrol edin.';
            dispatch(setAuthFailure(message));
        }
    };

    return (
        <div className="min-h-screen flex bg-white dark:bg-app-surface-dark transition-colors duration-500 overflow-hidden font-sans">
            {/* Left Side: Artwork & Branding (Consistent with Login) */}
            <div className="hidden lg:flex lg:w-1/3 relative bg-app-surface-dark overflow-hidden">
                <motion.div
                    initial={{ scale: 1.1, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="absolute inset-0 z-0"
                >
                    <img
                        src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop"
                        alt="Background"
                        className="w-full h-full object-cover opacity-60 grayscale-[0.3]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-app-surface-dark via-app-surface-dark/40 to-transparent" />
                </motion.div>

                <div className="relative z-10 flex flex-col justify-between p-12 w-full text-white">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex items-center gap-3"
                    >
                        <div className="w-8 h-8 bg-app-primary rounded-lg flex items-center justify-center shadow-lg shadow-app-primary/20">
                            <div className="w-4 h-4 bg-white rounded-sm rotate-45" />
                        </div>
                        <span className="text-lg font-medium tracking-tight">Rent Tracker Pro</span>
                    </motion.div>

                    <div className="space-y-4">
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 }}
                            className="text-4xl font-medium leading-[1.1]"
                        >
                            Aramıza <br />
                            <span className="text-app-primary">Katılın.</span>
                        </motion.h2>
                        <p className="text-app-dark-muted font-light">Profesyonel mülk yönetimi için ilk adımı atın.</p>
                    </div>

                    <div className="text-xs text-app-dark-subtle font-light">
                        © 2026 FatalSoft.
                    </div>
                </div>
            </div>

            {/* Right Side: Register Form */}
            <div className="w-full lg:w-2/3 flex items-center justify-center p-8 sm:p-12 overflow-y-auto relative">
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
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="w-full max-w-2xl space-y-10 z-10 py-12"
                >
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="space-y-2">
                            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-app-surface-onLight dark:text-app-surface-onDark">
                                Yeni Hesap Oluştur.
                            </h1>
                            <p className="text-app-light-muted dark:text-app-dark-muted">
                                Mülklerinizi akıllıca yönetmeye başlayın.
                            </p>
                        </div>
                        <Link to="/login" className="text-sm font-medium text-app-primary hover:underline underline-offset-4">
                            Zaten hesabınız var mı?
                        </Link>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            {/* Name */}
                            <div className="space-y-2">
                                <label className={cn(
                                    "text-xs font-medium uppercase tracking-wider transition-colors ml-1",
                                    errors.name ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                )}> Ad </label>
                                <input
                                    {...register('name')}
                                    placeholder="Adınız"
                                    className={cn(
                                        "w-full px-5 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px]",
                                        "bg-app-light-variant dark:bg-app-dark-variant/30",
                                        "border-app-light-border dark:border-app-dark-border",
                                        "focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                        "text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted",
                                        errors.name && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                    )}
                                />
                                {errors.name && <p className="text-[10px] text-app-semantic-error font-medium ml-1 mt-1">{errors.name.message}</p>}
                            </div>

                            {/* Surname */}
                            <div className="space-y-2">
                                <label className={cn(
                                    "text-xs font-medium uppercase tracking-wider transition-colors ml-1",
                                    errors.surname ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                )}> Soyad </label>
                                <input
                                    {...register('surname')}
                                    placeholder="Soyadınız"
                                    className={cn(
                                        "w-full px-5 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px]",
                                        "bg-app-light-variant dark:bg-app-dark-variant/30",
                                        "border-app-light-border dark:border-app-dark-border",
                                        "focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                        "text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted",
                                        errors.surname && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                    )}
                                />
                                {errors.surname && <p className="text-[10px] text-app-semantic-error font-medium ml-1 mt-1">{errors.surname.message}</p>}
                            </div>

                            {/* Email */}
                            <div className="space-y-2 md:col-span-2">
                                <label className={cn(
                                    "text-xs font-medium uppercase tracking-wider transition-colors ml-1",
                                    errors.email ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                )}> E-posta Adresi </label>
                                <div className="relative">
                                    <input
                                        {...register('email')}
                                        type="email"
                                        placeholder="fatalsoft.inc@gmail.com"
                                        className={cn(
                                            "w-full px-5 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px]",
                                            "bg-app-light-variant dark:bg-app-dark-variant/30",
                                            "border-app-light-border dark:border-app-dark-border",
                                            "focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                            "text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted",
                                            errors.email && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                        )}
                                    />
                                    <Mail className={cn(
                                        "absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors",
                                        errors.email ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                    )} />
                                </div>
                                {errors.email && <p className="text-[10px] text-app-semantic-error font-medium ml-1 mt-1">{errors.email.message}</p>}
                            </div>

                            {/* Phone */}
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-xs font-medium uppercase tracking-wider text-app-light-subtle dark:text-app-dark-subtle ml-1"> Telefon (Opsiyonel) </label>
                                <div className="relative">
                                    <input
                                        {...register('phone')}
                                        placeholder="5XX XXX XX XX"
                                        className={cn(
                                            "w-full px-5 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px]",
                                            "bg-app-light-variant dark:bg-app-dark-variant/30",
                                            "border-app-light-border dark:border-app-dark-border",
                                            "focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                            "text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted"
                                        )}
                                    />
                                    <Phone className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-app-light-subtle dark:text-app-dark-subtle" />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <label className={cn(
                                    "text-xs font-medium uppercase tracking-wider transition-colors ml-1",
                                    errors.password ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                )}> Şifre </label>
                                <div className="relative">
                                    <input
                                        {...register('password')}
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        className={cn(
                                            "w-full px-5 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px]",
                                            "bg-app-light-variant dark:bg-app-dark-variant/30",
                                            "border-app-light-border dark:border-app-dark-border",
                                            "focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                            "text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted",
                                            errors.password && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                        )}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className={cn(
                                            "absolute right-5 top-1/2 -translate-y-1/2 transition-colors",
                                            errors.password ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle hover:text-app-primary"
                                        )}
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-[10px] text-app-semantic-error font-medium ml-1 mt-1">{errors.password.message}</p>}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-2">
                                <label className={cn(
                                    "text-xs font-medium uppercase tracking-wider transition-colors ml-1",
                                    errors.confirmPassword ? "text-app-semantic-error" : "text-app-light-subtle dark:text-app-dark-subtle"
                                )}> Şifre Tekrar </label>
                                <input
                                    {...register('confirmPassword')}
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    className={cn(
                                        "w-full px-5 py-3.5 rounded-2xl border transition-all duration-300 outline-none text-[15px]",
                                        "bg-app-light-variant dark:bg-app-dark-variant/30",
                                        "border-app-light-border dark:border-app-dark-border",
                                        "focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5",
                                        "text-app-surface-onLight dark:text-app-surface-onDark placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted",
                                        errors.confirmPassword && "border-app-semantic-error focus:border-app-semantic-error focus:ring-app-semantic-error/5"
                                    )}
                                />
                                {errors.confirmPassword && <p className="text-[10px] text-app-semantic-error font-medium ml-1 mt-1">{errors.confirmPassword.message}</p>}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <motion.button
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                type="submit"
                                disabled={loading}
                                className={cn(
                                    "w-full md:w-auto md:min-w-[200px] py-4 px-8 rounded-2xl font-medium text-white transition-all duration-300 text-base flex items-center justify-center gap-2 group shadow-xl shadow-app-primary/20",
                                    "bg-app-primary hover:bg-app-primary-variant active:scale-[0.98]",
                                    "disabled:opacity-70 disabled:cursor-not-allowed"
                                )}
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                    <>
                                        Kayıt Ol
                                        <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </>
                                )}
                            </motion.button>

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center gap-3 p-4 rounded-2xl bg-app-semantic-error/10 border border-app-semantic-error/20 text-app-semantic-error"
                                    >
                                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                        <p className="text-sm font-medium">{error}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
