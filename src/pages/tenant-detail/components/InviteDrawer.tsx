import { Copy, Loader2, Unlink } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FormDrawer, PrimaryButton, SecondaryButton, apiError, mutedText } from '@/components/shared/PanelKit';
import { useToast } from '@/components/Toast/useToast';
import { dashboardService } from '@/features/dashboard/service';
import { openWhatsApp } from '@/lib/whatsapp';
import { formatDate } from '@/utils/format';
import type { TenantDetail } from '../types';

const inviteText = (name: string, code: string, expiresAt: string) => [
    `Merhaba ${name}, kira ödemelerinizi Kiranet'ten görebilirsiniz.`,
    '',
    `1. ${window.location.origin} adresinden veya Kira Takip uygulamasından ücretsiz üye olun.`,
    '2. "Kiracı modu"nu açıp "Davet kodum var"ı seçin.',
    `3. Şu kodu girin: ${code}`,
    '',
    `Kod ${formatDate(expiresAt)} tarihine kadar geçerlidir ve bir kez kullanılır.`,
].join('\n');

/** Lets the tenant see this record in their own account, or ends that. */
export function InviteDrawer({ tenant, onClose }: { tenant: TenantDetail; onClose: () => void }) {
    const { showToast } = useToast();
    const client = useQueryClient();
    const onError = (err: unknown) => showToast(apiError(err, 'İşlem yapılamadı. Lütfen tekrar deneyin.'), 'error');
    const invite = useMutation({ mutationFn: () => dashboardService.createInvite(tenant.tenant_id), onError });
    const unlink = useMutation({
        mutationFn: () => dashboardService.unlinkTenant(tenant.tenant_id),
        onSuccess: () => {
            client.invalidateQueries({ queryKey: ['tenant', String(tenant.tenant_id)] });
            showToast('Kiracının bağlantısı kaldırıldı.', 'success');
            onClose();
        },
        onError,
    });
    const code = invite.data;

    return (
        <FormDrawer open title={tenant.account_linked ? 'Kiracı hesabına bağlı' : 'Kiracıyı davet et'} onClose={onClose} footer={false}>
            <div className="space-y-5 text-sm text-app-surface-onLight dark:text-white">
                {tenant.account_linked ? (
                    <>
                        <p>Kiracınız bu kaydı kendi hesabında görüyor: ödemeleri, aidatı ve sözleşme tarihlerini. Değişiklik yapamaz, yalnızca ödediğini bildirebilir.</p>
                        <SecondaryButton onClick={() => unlink.mutate()} disabled={unlink.isPending} className="w-full">
                            <Unlink className="w-4 h-4" /> Bağlantıyı kaldır
                        </SecondaryButton>
                        <p className={mutedText}>Yeniden bağlamak için yeni bir kod gerekir.</p>
                    </>
                ) : !code ? (
                    <>
                        <p>Kiracınız kira ve aidat durumunu kendi hesabından görsün, ödediğini size oradan bildirsin. Kayıtlarınızı değiştiremez.</p>
                        <PrimaryButton onClick={() => invite.mutate()} disabled={invite.isPending} className="w-full">
                            {invite.isPending && <Loader2 className="w-4 h-4 animate-spin" />} Davet kodu oluştur
                        </PrimaryButton>
                    </>
                ) : (
                    <>
                        <div className="py-6 rounded-2xl bg-app-primary/10 text-center">
                            <p data-sr-mask className="text-2xl font-medium tracking-widest text-app-primary select-all">{code.code}</p>
                            <p className={`mt-2 ${mutedText}`}>{formatDate(code.expiresAt)} tarihine kadar geçerli</p>
                        </div>
                        <PrimaryButton onClick={() => openWhatsApp(tenant.tenant_phone, inviteText(tenant.tenant_name, code.code, code.expiresAt))} className="w-full">
                            WhatsApp ile gönder
                        </PrimaryButton>
                        <SecondaryButton
                            className="w-full"
                            onClick={async () => { await navigator.clipboard.writeText(code.code); showToast('Kod kopyalandı.', 'success'); }}
                        >
                            <Copy className="w-4 h-4" /> Kodu kopyala
                        </SecondaryButton>
                    </>
                )}
            </div>
        </FormDrawer>
    );
}
