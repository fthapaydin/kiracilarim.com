import React from 'react';
import { LucideIcon } from 'lucide-react';

interface InfoSectionProps {
    title: string;
    children: React.ReactNode;
}

export const InfoSection = ({ title, children }: InfoSectionProps) => {
    return (
        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-6 shadow-sm dark:shadow-none space-y-6">
            <h3 className="text-sm font-medium text-app-surface-onLight dark:text-white/60 uppercase tracking-normal">{title}</h3>
            <div className="space-y-4">
                {children}
            </div>
        </div>
    );
};

interface InfoRowProps {
    icon: LucideIcon;
    label: string;
    value: string;
}

export const InfoRow = ({ icon: Icon, label, value }: InfoRowProps) => {
    return (
        <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-lg bg-app-light-variant dark:bg-white/5 flex items-center justify-center text-app-light-muted dark:text-white/30 shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
            </div>
            <div>
                <p className="text-[10px] text-app-light-muted dark:text-white/20 font-medium uppercase tracking-normal">{label}</p>
                <p className="text-sm font-medium text-app-surface-onLight dark:text-white mt-1">{value}</p>
            </div>
        </div>
    );
};
