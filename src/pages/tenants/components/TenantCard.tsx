import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Archive, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tenant } from '../types';
import { formatCurrency } from '@/utils/format';
import { getPropertyType } from '@/utils/property';

interface TenantCardProps {
    tenant: Tenant;
    index: number;
}

export const TenantCard = ({ tenant, index }: TenantCardProps) => {
    const navigate = useNavigate();
    const isBusiness = tenant.type === 2;
    const propType = getPropertyType(tenant.type);
    const accentColor = isBusiness ? 'text-fuchsia-400' : 'text-sky-400';
    const accentBg = isBusiness ? 'bg-fuchsia-400/10' : 'bg-sky-400/10';
    const isArchived = tenant.is_archived === true || tenant.is_archived === 1;
    const isLocked = !!tenant.locked && !isArchived;

    const name = tenant.tenant_name;
    const surname = tenant.tenant_surname;
    const address = tenant.tenant_address || 'Adres girilmedi';
    const rentAmount = typeof tenant.rent_amount === 'string' ? parseFloat(tenant.rent_amount) : tenant.rent_amount;

    // Payment Progress Calculation
    const totalMonths = tenant.contract_duration > 0 ? tenant.contract_duration : 12;
    const paidMonths = (tenant.payments || []).filter(p =>
        p.is_paid === true || p.is_paid === 1
    ).length;
    const progress = Math.min(paidMonths / totalMonths, 1);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: (index % 10) * 0.05 }}
            className="group relative"
            onClick={() => {
                if (isLocked) {
                    navigate('/subscription');
                    return;
                }

                if (tenant.tenant_id) {
                    navigate(`/tenant/${tenant.tenant_id}`);
                }
            }}
        >
            <div className={cn(
                "bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl overflow-hidden hover:border-app-primary/30 dark:hover:border-white/10 transition-all active:scale-[0.98] cursor-pointer shadow-sm dark:shadow-none block",
                isLocked && "relative"
            )}>
                {/* Lock Overlay */}
                {isLocked && (
                    <div className="absolute inset-0 z-10 backdrop-blur-[4px] bg-[#0F1117]/20 flex items-center justify-center">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate('/subscription');
                            }}
                            className="cursor-pointer bg-app-light-elevated/90 dark:bg-[#161922]/90 border border-app-light-border dark:border-white/10 rounded-xl px-4 py-2 flex items-center gap-3 shadow-2xl hover:bg-app-primary hover:text-white hover:border-app-primary transition-all group/btn"
                        >
                            <Zap className="w-5 h-5 text-amber-500 group-hover/btn:text-white" />
                            <span className="text-xs font-medium">Planınızı Yükseltin</span>
                        </button>
                    </div>
                )}

                <div className={cn("transition-all", isLocked && "opacity-20")}>
                    {/* Top Identity */}
                    <div className="p-4 flex items-center gap-3">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-medium text-sm", accentBg, accentColor)}>
                            {name?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 data-sr-mask className="text-sm font-medium text-app-surface-onLight dark:text-white truncate">{name} {surname}</h3>
                            <p data-sr-mask={tenant.tenant_address ? '' : undefined} className="text-[11px] text-app-light-muted dark:text-white/40 truncate mt-0.5">{address}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                            {isArchived && (
                                <div className="px-2 py-1 rounded-md flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                    <Archive className="w-3 h-3 opacity-80" />
                                    <span className="text-[10px] font-medium uppercase">Arşiv</span>
                                </div>
                            )}
                            <div className={cn("px-2 py-1 rounded-md flex items-center gap-1.5", accentBg)}>
                                <propType.icon className={cn("w-3 h-3 opacity-70", accentColor)} />
                                <span className={cn("text-[10px] font-medium uppercase", accentColor)}>{propType.label}</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-[1px] bg-app-light-border dark:bg-white/5" />

                    {/* Bottom Metrics */}
                    <div className="p-4 flex items-center justify-between">
                        {/* Rent */}
                        <div className="flex-1">
                            <p className="text-[10px] text-app-light-muted dark:text-white/20 font-medium uppercase leading-none">Aylık Kira</p>
                            <p className="text-sm font-medium text-app-surface-onLight dark:text-white mt-1.5">{formatCurrency(rentAmount)}</p>
                        </div>

                        <div className="w-[1px] h-8 bg-app-light-border dark:bg-white/5 mx-3" />

                        {/* Payment */}
                        <div className="flex-[1.2] flex items-center gap-2">
                            <div className="flex-1 min-w-0">
                                <p className="text-[10px] text-app-light-muted dark:text-white/20 font-medium uppercase leading-none">Ödeme Dönemi</p>
                                <p className="text-sm font-medium text-app-surface-onLight dark:text-white mt-1.5 truncate">
                                    {paidMonths}/{totalMonths} Ay
                                </p>
                            </div>
                            {/* Progress Circle */}
                            <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                                <svg className="w-full h-full -rotate-90">
                                    <circle cx="16" cy="16" r="14" className="stroke-app-light-border dark:stroke-white/5 fill-none" strokeWidth="2.5" />
                                    <circle
                                        cx="16" cy="16" r="14"
                                        className={cn("fill-none transition-all duration-1000", accentColor)}
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        strokeDasharray={2 * Math.PI * 14}
                                        strokeDashoffset={2 * Math.PI * 14 * (1 - progress)}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <span className={cn("absolute text-[8px] font-medium", accentColor)}>%{Math.round(progress * 100)}</span>
                            </div>
                        </div>

                        <div className="w-[1px] h-8 bg-app-light-border dark:bg-white/5 mx-3" />

                        {/* Property Type */}
                        <div className="flex-1">
                            <p className="text-[10px] text-app-light-muted dark:text-white/20 font-medium uppercase leading-none">Mülk Tipi</p>
                            <p className="text-sm font-medium text-app-surface-onLight dark:text-white mt-1.5 truncate">{isBusiness ? 'İşyeri' : 'Konut'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
