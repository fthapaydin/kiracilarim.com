import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface DetailStatCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon | string;
    iconColor?: string;
    iconBg?: string;
    progress?: number; // 0 to 1
    index?: number;
}

export const DetailStatCard = ({ 
    label, 
    value, 
    icon: Icon, 
    iconColor = "text-app-primary", 
    iconBg = "bg-app-primary/10",
    progress,
    index = 0
}: DetailStatCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 p-6 rounded-3xl flex flex-col items-center justify-center text-center space-y-4 shadow-sm dark:shadow-none relative overflow-hidden group"
        >
            {/* Icon */}
            <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500",
                iconBg,
                iconColor
            )}>
                {typeof Icon === 'string' ? (
                    <span className="text-xl font-bold">{Icon}</span>
                ) : (
                    <Icon className="w-6 h-6" />
                )}
            </div>

            {/* Content */}
            <div className="space-y-1">
                <h3 className="text-xl font-medium text-app-surface-onLight dark:text-white tracking-normal">
                    {value}
                </h3>
                <p className="text-[11px] text-app-light-muted dark:text-white/40 font-medium uppercase tracking-normal">
                    {label}
                </p>
            </div>

            {/* Progress Bar (Optional) */}
            {progress !== undefined && (
                <div className="w-24 h-1.5 bg-app-light-variant dark:bg-white/5 rounded-full overflow-hidden mt-2">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress * 100}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="h-full bg-amber-400 rounded-full"
                    />
                </div>
            )}
        </motion.div>
    );
};
