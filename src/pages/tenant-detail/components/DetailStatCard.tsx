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
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center gap-3 text-center shadow-sm dark:shadow-none relative overflow-hidden group hover:border-app-primary/20 transition-colors"
        >
            {/* Icon */}
            <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500",
                iconBg,
                iconColor
            )}>
                {typeof Icon === 'string' ? (
                    <span className="text-lg font-bold">{Icon}</span>
                ) : (
                    <Icon className="w-5 h-5" />
                )}
            </div>

            {/* Content */}
            <div className="space-y-0.5">
                <h3 className="text-lg font-medium text-app-surface-onLight dark:text-white tracking-normal">
                    {value}
                </h3>
                <p className="text-[10px] text-app-light-muted dark:text-white/40 font-medium uppercase tracking-widest">
                    {label}
                </p>
            </div>

            {/* Progress Bar (Optional) */}
            {progress !== undefined && (
                <div className="w-20 h-1 bg-app-light-variant dark:bg-white/5 rounded-full overflow-hidden">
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
