import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MessageCircle, Printer, X } from 'lucide-react';

export interface ReceiptRow { label: string; value: string; mask?: boolean }

function whatsAppUrl(phone: string | null, text: string) {
    const digits = (phone ?? '').replace(/\D/g, '').replace(/^0+/, '');
    // A ten digit number is a Turkish one without its country code.
    const target = digits.length === 10 ? `90${digits}` : digits;
    return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

/** A rent receipt on screen, ready to print, save as PDF or send on WhatsApp. */
export function ReceiptSheet({ number, rows, phone = null, onClose }: {
    number: string; rows: ReceiptRow[]; phone?: string | null; onClose: () => void;
}) {
    const text = ['KİRA TAHSİLAT MAKBUZU', ...rows.map((r) => `${r.label}: ${r.value}`), '', 'Kiranet ile oluşturulmuştur.'].join('\n');

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        // Browsers suggest the page title as the PDF file name.
        const title = document.title;
        document.title = number;
        window.addEventListener('keydown', onKey);
        return () => { document.title = title; window.removeEventListener('keydown', onKey); };
    }, [number, onClose]);

    // index.css hides everything except .print-sheet while printing.
    return createPortal(
        <div className="print-sheet fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/40 print:static print:block print:p-0 print:bg-white" onClick={onClose}>
            <div
                role="dialog"
                data-sr-block
                aria-modal="true"
                aria-label="Kira tahsilat makbuzu"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white text-[#0F1117] shadow-xl print:max-w-none print:max-h-none print:overflow-visible print:shadow-none"
            >
                <div className="p-6">
                    <div className="flex items-start justify-between pb-4 border-b border-black/10">
                        <div>
                            <p className="text-lg font-medium text-[#0A6AA8]">Kiranet</p>
                            <h3 className="text-base font-medium mt-1">Kira Tahsilat Makbuzu</h3>
                        </div>
                        <button type="button" onClick={onClose} aria-label="Kapat" className="cursor-pointer p-2 rounded-full text-black/50 hover:bg-black/5 print:hidden">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <dl className="py-2">
                        {rows.map((r) => (
                            <div key={r.label} className="flex justify-between gap-6 py-2.5 border-b border-black/5 text-sm">
                                <dt className="text-black/60 shrink-0">{r.label}</dt>
                                <dd data-sr-mask={r.mask ? '' : undefined} className="font-medium text-right break-words min-w-0">{r.value}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className="text-xs text-black/50 pt-2">Bu makbuz Kiranet ile oluşturulmuştur.</p>
                </div>
                <div className="flex gap-3 px-6 pb-6 print:hidden">
                    {/* A button, not a link: the address holds the whole receipt and must not sit in the page. */}
                    <button
                        type="button"
                        onClick={() => window.open(whatsAppUrl(phone, text), '_blank', 'noopener,noreferrer')}
                        className="cursor-pointer flex-1 py-3 rounded-xl text-sm font-medium bg-[#128C4A] text-white hover:bg-[#0F7A40] flex items-center justify-center gap-2"
                    >
                        <MessageCircle className="w-4 h-4" /> WhatsApp
                    </button>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="cursor-pointer flex-1 py-3 rounded-xl text-sm font-medium border border-black/10 hover:bg-black/5 flex items-center justify-center gap-2"
                    >
                        <Printer className="w-4 h-4" /> Yazdır / PDF
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
