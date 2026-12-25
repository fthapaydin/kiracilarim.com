import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';

import { useToast } from '@/components/Toast/useToast';
import { authService } from '@/features/auth/service';
import { logout } from '@/features/auth';
import { useAppDispatch } from '@/hooks';

/** Permanent account deletion, same rules as the mobile app (DELETE /user/account). */
export function DeleteAccountSection({ hasPassword }: { hasPassword: boolean }) {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    const [password, setPassword] = useState('');
    const [accepted, setAccepted] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState('');

    const close = () => {
        setIsOpen(false);
        setPassword('');
        setAccepted(false);
        setError('');
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!password || !accepted || isDeleting) return;
        setIsDeleting(true);
        setError('');
        try {
            await authService.deleteAccount(password);
            queryClient.clear();
            dispatch(logout());
            showToast('Hesabınız ve tüm verileriniz silindi.', 'success');
            navigate('/login', { replace: true });
        } catch (err: any) {
            setError(err?.response?.data?.message || err?.message || 'Hesap silinemedi.');
            setIsDeleting(false);
        }
    };

    return (
        <section className="space-y-5">
            <div>
                <h3 className="text-[18px] font-medium text-[#0F1117] dark:text-white">Hesabı Sil</h3>
                <p className="text-[13px] text-[#0F1117]/60 dark:text-white/50 mt-1 max-w-2xl leading-relaxed">
                    Hesabınızla birlikte tüm mülk, kiracı, ödeme, gider ve dosya kayıtlarınız kalıcı olarak silinir.
                    Google Play aboneliğiniz varsa onu Play Store üzerinden ayrıca iptal edin.
                </p>
            </div>

            {!hasPassword ? (
                <p className="text-[13px] text-amber-700 dark:text-amber-400">
                    Hesabınızı silebilmek için önce yukarıdan bir şifre belirleyin. Silme sırasında bu şifre sorulur.
                </p>
            ) : !isOpen ? (
                <button
                    type="button"
                    data-sr-name="account_delete_open"
                    onClick={() => setIsOpen(true)}
                    className="cursor-pointer px-6 py-3 rounded-full text-[14px] font-medium text-red-600 dark:text-red-400 border border-red-500/30 hover:bg-red-500/5 transition-all"
                >
                    Hesabımı silmek istiyorum
                </button>
            ) : (
                <form onSubmit={submit} className="max-w-md p-6 rounded-[24px] border border-red-500/30 bg-red-500/[0.04] space-y-4">
                    <label className="block">
                        <span className="text-[13px] font-medium text-[#0F1117]/70 dark:text-white/60">Şifreniz</span>
                        <input
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); setError(''); }}
                            className="mt-2 w-full px-5 py-3.5 rounded-2xl bg-white dark:bg-[#1a1d25] border border-black/[0.08] dark:border-white/10 focus:border-red-500/50 outline-none text-[15px] dark:text-white"
                        />
                    </label>
                    {error && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</p>}
                    <label className="flex items-start gap-3 cursor-pointer text-[13px] text-[#0F1117]/70 dark:text-white/60">
                        <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 w-4 h-4 accent-red-500" />
                        Bütün kayıtlarımın silineceğini ve bunun geri alınamayacağını anladım.
                    </label>
                    <div className="flex flex-wrap gap-3 pt-1">
                        <button type="button" onClick={close} disabled={isDeleting} className="cursor-pointer px-5 py-3 rounded-full text-[14px] font-medium border border-black/10 dark:border-white/10 dark:text-white disabled:opacity-50">
                            Vazgeç
                        </button>
                        <button
                            type="submit"
                            data-sr-name="account_delete_confirm"
                            disabled={!password || !accepted || isDeleting}
                            className="cursor-pointer px-5 py-3 rounded-full text-[14px] font-medium text-white bg-red-600 hover:bg-red-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                            Hesabımı kalıcı olarak sil
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
