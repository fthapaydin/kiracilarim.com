import { useState } from 'react';
import { ExternalLink } from 'lucide-react';

import { Payment } from '../types';
import { formatDate, formatMoney } from '@/utils/format';

interface ClaimReviewProps {
    payment: Payment;
    isLoading: boolean;
    onApprove: () => void;
    onReject: (reason: string) => void;
    /** Leave the message and use the normal payment form. */
    onEdit: () => void;
}

const BUTTON = 'cursor-pointer w-full py-3.5 rounded-2xl text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed';

const Row = ({ label, value }: { label: string; value: string }) => (
    <div className="flex justify-between gap-4 py-2 text-sm">
        <dt className="text-app-light-muted dark:text-white/50">{label}</dt>
        <dd className="text-right font-medium text-app-surface-onLight dark:text-white break-words min-w-0">{value}</dd>
    </div>
);

/** The tenant said "I paid": the landlord approves or refuses it. */
export const ClaimReview = ({ payment, isLoading, onApprove, onReject, onEdit }: ClaimReviewProps) => {
    const [rejecting, setRejecting] = useState(false);
    const [reason, setReason] = useState('');
    const claim = payment.claim;
    if (!claim) return null;

    const left = Number(payment.amount) - Number(payment.paid_amount) - claim.amount;

    return (
        <div className="space-y-5">
            <div>
                <p className="font-medium text-app-surface-onLight dark:text-white">Kiracınız ödediğini bildirdi</p>
                <p className="mt-1 text-sm text-app-light-muted dark:text-white/50">
                    Onaylamadan önce paranın hesabınıza geçtiğini kontrol edin.
                </p>
            </div>

            <dl data-sr-mask>
                <Row label="Bildirilen tutar" value={formatMoney(claim.amount)} />
                <Row label="Ödeme tarihi" value={formatDate(claim.paid_on)} />
                {claim.note && <Row label="Not" value={claim.note} />}
                {!claim.receipt_url && <Row label="Dekont" value="Eklenmemiş" />}
            </dl>
            {claim.receipt_url && (
                <a
                    href={claim.receipt_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-app-primary hover:underline"
                >
                    <ExternalLink className="w-4 h-4" /> Dekontu aç
                </a>
            )}
            {left > 0.01 && (
                <p className="text-sm text-amber-600 dark:text-amber-400">Onaylarsanız {formatMoney(left)} borç kalır.</p>
            )}

            {rejecting ? (
                <div className="space-y-3">
                    <label className="block text-sm text-app-light-muted dark:text-white/50">
                        Ret nedeni (isteğe bağlı)
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            maxLength={300}
                            rows={3}
                            autoFocus
                            placeholder="Örn. Ödeme hesabıma geçmedi"
                            className="mt-2 w-full rounded-2xl border border-app-light-border dark:border-white/10 bg-app-light-variant dark:bg-white/5 p-3 text-sm text-app-surface-onLight dark:text-white outline-none focus:border-app-primary"
                        />
                    </label>
                    <button type="button" disabled={isLoading} onClick={() => onReject(reason.trim())} className={`${BUTTON} bg-red-500 hover:bg-red-600 text-white`}>
                        {isLoading ? 'Kaydediliyor...' : 'Reddet'}
                    </button>
                    <button type="button" disabled={isLoading} onClick={() => setRejecting(false)} className={`${BUTTON} text-app-light-muted dark:text-white/50`}>
                        Vazgeç
                    </button>
                </div>
            ) : (
                <div className="space-y-3">
                    <button type="button" disabled={isLoading} onClick={onApprove} className={`${BUTTON} bg-emerald-600 hover:bg-emerald-700 text-white`}>
                        {isLoading ? 'Kaydediliyor...' : 'Onayla'}
                    </button>
                    <button type="button" disabled={isLoading} onClick={() => setRejecting(true)} className={`${BUTTON} border border-red-400/50 text-red-500 hover:bg-red-500/10`}>
                        Reddet
                    </button>
                    <button type="button" disabled={isLoading} onClick={onEdit} className={`${BUTTON} text-app-light-muted dark:text-white/50 hover:text-app-primary`}>
                        Ödemeyi kendim düzenleyeceğim
                    </button>
                </div>
            )}
        </div>
    );
};
