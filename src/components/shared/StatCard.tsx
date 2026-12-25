import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    color: string;
    bg: string;
}

const box = 'bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl shadow-sm dark:shadow-none';

// Phones: one compact row (icon, label, value). From `sm` up: the tall card with the label top right.
export const StatCard = ({ label, value, icon: Icon, color, bg }: StatCardProps) => {
    return (
        <div className={cn(box, 'p-4 sm:p-5 flex items-center gap-3.5 sm:block')}>
            <div className="flex items-center justify-between sm:mb-4 flex-shrink-0">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", bg, color)}>
                    <Icon className="w-5 h-5" />
                </div>
                <span className="hidden sm:inline text-[12px] text-app-light-muted dark:text-white/50">{label}</span>
            </div>
            <div className="min-w-0">
                <p className="sm:hidden text-[11px] text-app-light-muted dark:text-white/40">{label}</p>
                <h3 data-sr-mask className="text-xl sm:text-2xl font-medium text-app-surface-onLight dark:text-white truncate">{value}</h3>
            </div>
        </div>
    );
};

export const StatCardSkeleton = () => (
    <div className={cn(box, 'p-4 sm:p-5 animate-pulse flex items-center gap-3.5 sm:block')}>
        <div className="flex items-center justify-between sm:mb-4">
            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/[0.06]" />
            <div className="hidden sm:block h-2.5 w-20 rounded bg-black/5 dark:bg-white/[0.06]" />
        </div>
        <div className="h-7 w-28 rounded-lg bg-black/5 dark:bg-white/[0.06]" />
    </div>
);
