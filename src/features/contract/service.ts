// Spec: docs/specs/panel-mulk-gider-aidat.md §4.4. Preview needs enough credit but does not spend it.
import apiClient from '@/lib/api-client';

/** Opens the tenant's contract PDF in a new tab. Throws with the API's message on failure. */
export async function openContractPreview(tenantId: number | string): Promise<void> {
    // Open the tab first so the browser does not treat it as a pop-up.
    const tab = window.open('', '_blank');
    try {
        const r = await apiClient.get<Blob>(`/v1/tenant/${tenantId}/contract/preview`, { responseType: 'blob', timeout: 60000 });
        const url = URL.createObjectURL(new Blob([r.data], { type: 'application/pdf' }));
        if (tab) tab.location.href = url; else window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err: any) {
        tab?.close();
        // Error bodies come back as Blob because of responseType.
        const data = err?.response?.data;
        let message = 'Sözleşme yüklenemedi.';
        if (data instanceof Blob) {
            try { message = JSON.parse(await data.text())?.message || message; } catch { /* keep default */ }
        }
        throw new Error(message);
    }
}
