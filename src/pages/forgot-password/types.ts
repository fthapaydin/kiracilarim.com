import { z } from '@/lib/zod';

export const emailSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi girin'),
});

export const resetSchema = z.object({
    code: z.string().length(5, 'Doğrulama kodu 5 karakter olmalıdır'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
    confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Şifreler eşleşmiyor",
    path: ["confirmPassword"],
});

export type EmailFormValues = z.infer<typeof emailSchema>;
export type ResetFormValues = z.infer<typeof resetSchema>;
