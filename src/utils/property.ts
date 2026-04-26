import { Home as HomeIcon, Building2 } from 'lucide-react';

export const getPropertyType = (type: number) => {
    switch (type) {
        case 1:
            return { label: 'Konut', icon: HomeIcon, color: 'text-sky-400', bg: 'bg-sky-400/10' };
        case 2:
            return { label: 'İşyeri', icon: Building2, color: 'text-fuchsia-400', bg: 'bg-fuchsia-400/10' };
        default:
            return { label: 'Diğer', icon: Building2, color: 'text-slate-400', bg: 'bg-slate-400/10' };
    }
};
