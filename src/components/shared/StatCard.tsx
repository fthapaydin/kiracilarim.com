import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    color: string;
    bg: string;
}

export const StatCard = ({ label, value, icon: Icon, color, bg }: StatCardProps) => {
    return (
        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 p-5 rounded-2xl shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between mb-4">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", bg, color)}>
                    <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-app-light-muted dark:text-white/20 font-medium uppercase tracking-normal">{label}</span>
            </div>
            <h3 className="text-2xl font-medium text-app-surface-onLight dark:text-white tracking-normal">{value}</h3>
        </div>
    );
};
