// Property and apartment forms. Spec: docs/specs/panel-mulk-gider-aidat.md §4.1
import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/Toast';
import { Field, FormDrawer, PrimaryButton, apiError, inputBase, mutedText } from '@/components/shared/PanelKit';
import { Apartment, Property, propertyService, shown } from '@/features/property/service';

export function PropertyForm({ open, item, onClose, onSaved }: {
    open: boolean; item?: Property; onClose: () => void; onSaved: () => void;
}) {
    const { showToast } = useToast();
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (open) { setName(item?.name ?? ''); setAddress(item?.address ?? ''); setError(''); }
    }, [open, item]);

    const mutation = useMutation({
        mutationFn: () => item
            ? propertyService.updateProperty(item.id, { name, address })
            : propertyService.createProperty({ name, address }),
        onSuccess: () => {
            onSaved();
            showToast(item ? 'Mülk / bina güncellendi' : 'Mülk / bina başarıyla eklendi', 'success');
            onClose();
        },
        onError: (err) => showToast(apiError(err, item ? 'Güncelleme başarısız oldu' : 'Mülk eklenemedi'), 'error'),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) { setError('Lütfen mülk veya bina adını girin.'); return; }
        mutation.mutate();
    };

    return (
        <FormDrawer
            open={open} onClose={onClose} pending={mutation.isPending} formId="property-form"
            title={item ? 'Mülk / Bina Düzenle' : 'Yeni Mülk / Bina Ekle'}
            submitLabel={item ? 'Kaydet' : 'Mülk / Bina Kaydet'}
            submitSrName="property_save"
        >
            <form id="property-form" onSubmit={submit} className="space-y-4" noValidate>
                <Field label="Mülk / Bina Adı *" error={error}>
                    <input
                        className={inputBase} value={name} autoFocus maxLength={120}
                        onChange={e => { setName(e.target.value); setError(''); }}
                        placeholder="Örn: Yıldız Apartmanı, Çarşı İş Hanı"
                    />
                </Field>
                <Field label="Adres (İsteğe bağlı)">
                    <textarea
                        className={inputBase} rows={3} value={address} maxLength={500}
                        onChange={e => setAddress(e.target.value)} placeholder="Mahalle, cadde, sokak…"
                    />
                </Field>
            </form>
        </FormDrawer>
    );
}

export function ApartmentForm({ open, item, propertyId, properties, onAddProperty, onClose, onSaved }: {
    open: boolean; item?: Apartment; propertyId?: number; properties: Property[];
    onAddProperty: () => void; onClose: () => void; onSaved: () => void;
}) {
    const { showToast } = useToast();
    const [pid, setPid] = useState('');
    const [door, setDoor] = useState('');
    const [floor, setFloor] = useState('');
    const [rooms, setRooms] = useState('');
    const [errors, setErrors] = useState<{ pid?: string; door?: string }>({});

    useEffect(() => {
        if (!open) return;
        const start = propertyId ?? item?.property?.id ?? (properties.length === 1 ? properties[0].id : undefined);
        setPid(start ? String(start) : '');
        setDoor(item?.doorNumber ?? '');
        setFloor(shown(item?.floor));
        setRooms(shown(item?.roomCount));
        setErrors({});
    }, [open, item, propertyId, properties]);

    const mutation = useMutation({
        mutationFn: () => item
            ? propertyService.updateApartment(item.id, { doorNumber: door, floor, roomCount: rooms })
            : propertyService.createApartment({ propertyId: Number(pid), doorNumber: door, floor, roomCount: rooms }),
        onSuccess: () => {
            onSaved();
            showToast(item ? 'Daire / dükkan güncellendi' : 'Daire / dükkan eklendi', 'success');
            onClose();
        },
        onError: (err) => showToast(apiError(err, item ? 'Güncelleme başarısız oldu' : 'Daire / dükkan eklenemedi'), 'error'),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const next: typeof errors = {};
        if (!item && !pid) next.pid = 'Lütfen bir mülk / bina seçin.';
        if (!door.trim()) next.door = 'Lütfen kapı / daire / dükkan numarasını girin.';
        setErrors(next);
        if (Object.keys(next).length === 0) mutation.mutate();
    };

    const noProperties = !item && properties.length === 0;

    return (
        <FormDrawer
            open={open} onClose={onClose} pending={mutation.isPending} formId="apartment-form" footer={!noProperties}
            title={item ? 'Daire / Dükkan Düzenle' : 'Yeni Daire / Dükkan Ekle'}
            submitSrName="apartment_save"
            submitLabel={item ? 'Kaydet' : 'Daire / Dükkan Kaydet'}
        >
            {noProperties ? (
                <div className="space-y-4">
                    <p className={mutedText + ' text-sm'}>Henüz mülk veya binanız yok. Önce bir mülk ekleyin.</p>
                    <PrimaryButton onClick={onAddProperty}>Mülk Ekle</PrimaryButton>
                </div>
            ) : (
                <form id="apartment-form" onSubmit={submit} className="space-y-4" noValidate>
                    <Field label="Mülk / Bina Seçin *" error={errors.pid}>
                        <select
                            className={inputBase} value={pid} disabled={!!item}
                            onChange={e => { setPid(e.target.value); setErrors(x => ({ ...x, pid: undefined })); }}
                        >
                            {!pid && <option value="">Mülk / bina seçin</option>}
                            {properties.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                        </select>
                    </Field>
                    <Field label="Kapı / Daire / Dükkan No *" error={errors.door}>
                        <input
                            className={inputBase} value={door} maxLength={30}
                            onChange={e => { setDoor(e.target.value); setErrors(x => ({ ...x, door: undefined })); }}
                            placeholder="Örn: 5, 12A, Dükkan 3"
                        />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Kat">
                            <input className={inputBase} value={floor} maxLength={30} onChange={e => setFloor(e.target.value)} placeholder="Örn: 3, Giriş" />
                        </Field>
                        <Field label="Oda / Detay">
                            <input className={inputBase} value={rooms} maxLength={30} onChange={e => setRooms(e.target.value)} placeholder="Örn: 3+1, 120 m²" />
                        </Field>
                    </div>
                </form>
            )}
        </FormDrawer>
    );
}
