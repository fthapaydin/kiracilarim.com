import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ErrorBox, PrimaryButton, apiError, inputBase, mutedText } from '@/components/shared/PanelKit';
import { useToast } from '@/components/Toast/useToast';
import { formatIban, ibanService } from '@/features/iban/service';
import { cn } from '@/lib/utils';

/** Where the rent is paid. */
export function IbanSection() {
    const { showToast } = useToast();
    const client = useQueryClient();
    const query = useQuery({ queryKey: ['iban'], queryFn: ibanService.get });
    const [iban, setIban] = useState('');
    useEffect(() => { if (query.data !== undefined) setIban(formatIban(query.data)); }, [query.data]);
    const save = useMutation({
        mutationFn: () => ibanService.save(iban),
        onSuccess: (saved) => {
            client.setQueryData(['iban'], saved);
            showToast(saved ? 'IBAN kaydedildi.' : 'IBAN kaldırıldı.', 'success');
        },
        onError: (err) => showToast(apiError(err, 'IBAN kaydedilemedi. Lütfen tekrar deneyin.'), 'error'),
    });

    return (
        <section className="space-y-4">
            <div>
                <h3 className="text-[18px] font-medium text-[#0F1117] dark:text-white">Kira için IBAN</h3>
                <p className={cn('text-[13px] mt-1', mutedText)}>
                    Davet koduyla bağlanan kiracılarınız bu IBAN'ı görür. WhatsApp kira hatırlatmasına da eklenir. Boş bırakabilirsiniz.
                </p>
            </div>
            {query.isError && <ErrorBox text={apiError(query.error, 'IBAN yüklenemedi.')} onRetry={() => query.refetch()} />}
            <form className="flex flex-col sm:flex-row gap-3" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
                <input
                    data-sr-mask className={cn(inputBase, 'sm:max-w-md')} value={iban} onChange={e => setIban(formatIban(e.target.value))}
                    placeholder="TR00 0000 0000 0000 0000 0000 00" aria-label="IBAN" autoComplete="off" disabled={!query.isSuccess}
                />
                <PrimaryButton type="submit" disabled={!query.isSuccess || save.isPending || iban === formatIban(query.data ?? '')}>Kaydet</PrimaryButton>
            </form>
        </section>
    );
}
