import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LucideIcon, Settings, LogOut, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/hooks";
import { PATHS } from "@/routes/paths";
import { User } from "@/features/auth/types";

interface NavItem {
    group: string;
    name: string;
    path: string;
    icon: LucideIcon;
    badge?: string;
}

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    navItems: NavItem[];
    user: User | null;
    onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, navItems, user, onLogout }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const { config } = useAppSelector((state) => state.auth);

    return (
        <aside
            className={cn(
                "hidden lg:flex flex-col relative z-40 transition-all duration-300 h-screen sticky top-0",
                "bg-white dark:bg-[#0F1117]",
                "border-r border-black/[0.08] dark:border-white/10",
                isOpen ? "w-[248px]" : "w-[88px]"
            )}
        >
            {/* Premium Branding Section */}
            <div className="h-24 flex items-center px-5 mb-2">
                <Link to="/" className="flex items-center gap-3.5 group">
                    <div className="relative">
                        {/* Dynamic Glow Effect */}
                        <div className="absolute inset-0 bg-app-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                        <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center relative z-10 transition-all duration-500 group-hover:scale-[1.02]",
                            "bg-gradient-to-br from-[#0F1117] to-[#1a1d25] dark:from-white/[0.08] dark:to-white/[0.02]",
                            "border border-white/10 shadow-2xl"
                        )}>
                            <img
                                src="/logo-192.png"
                                alt="Logo"
                                className="w-full h-full rounded-2xl object-cover"
                            />
                        </div>
                    </div>

                    <AnimatePresence>
                        {isOpen && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                                className="flex flex-col"
                            >
                                <span className="text-[20px] font-semibold tracking-tight text-[#0F1117] dark:text-white leading-none">
                                    Kiranet
                                </span>
                                <span className="text-[11px] text-[#0F1117]/50 dark:text-white/45 mt-1.5">
                                    Mülk Yönetimi
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 min-h-0 overflow-y-auto px-4 mt-2 space-y-1">
                {navItems.map((item, i) => {
                    // A tenant, ticket or purchase page belongs to the menu entry it was opened from.
                    const isActive = location.pathname === item.path
                        || (item.path === PATHS.HOME && /^\/tenants?(\/|$)/.test(location.pathname))
                        || (item.path === PATHS.SUPPORT && location.pathname.startsWith('/support/'))
                        || (item.path === PATHS.SUBSCRIPTION && location.pathname === PATHS.ORDERS);
                    const newGroup = item.group !== navItems[i - 1]?.group;
                    return (
                        <React.Fragment key={item.path}>
                        {newGroup && (isOpen
                            ? <p className={cn("px-4 pb-1 text-[12px] font-medium text-app-light-muted dark:text-white/40", i > 0 && "pt-4")}>{item.group}</p>
                            : i > 0 && <div className="mx-3 my-2 h-px bg-black/[0.08] dark:bg-white/10" />)}
                        <Link
                            to={item.path}
                            className={cn(
                                "flex items-center gap-3.5 px-4 py-2.5 rounded-full transition-all duration-200 group relative w-full",
                                isActive
                                    ? "bg-app-primary/[0.05] text-app-primary"
                                    : "text-app-surface-onLight dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.06]"
                            )}
                        >
                            <div className="relative flex items-center justify-center">
                                <item.icon className={cn(
                                    "w-[22px] h-[22px] transition-all duration-200",
                                    isActive
                                        ? "text-app-primary"
                                        : "text-app-surface-onLight dark:text-white"
                                )} />
                                {isActive && (
                                    <motion.div
                                        layoutId="sidebar-active-dot"
                                        className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117] shadow-sm"
                                    />
                                )}
                            </div>

                            {isOpen && (
                                <span className={cn(
                                    "text-[16px] whitespace-nowrap",
                                    isActive
                                        ? "font-medium"
                                        : "font-normal"
                                )}>
                                    {item.name}
                                    {item.badge && (
                                        <span className="ml-2 align-middle px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-600 dark:text-amber-400 text-[11px] font-semibold">{item.badge}</span>
                                    )}
                                </span>
                            )}
                        </Link>
                        </React.Fragment>
                    );
                })}
            </nav>

            {/* Profile Section */}
            <div className="p-4 mb-6 relative">
                <AnimatePresence>
                    {isProfileOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className={cn(
                                "absolute bottom-full left-4 right-4 mb-3 p-2 rounded-2xl z-50",
                                "bg-white dark:bg-[#1a1d25]",
                                "border border-black/[0.08] dark:border-white/10",
                                "shadow-2xl shadow-black/10"
                            )}
                        >
                            <div className="flex flex-col gap-1">
                                <button
                                    onClick={() => { navigate('/settings'); setIsProfileOpen(false); }}
                                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] text-app-surface-onLight dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.05] transition-colors"
                                >
                                    <Settings className="w-4 h-4" />
                                    <span>Profil Ayarları</span>
                                </button>
                                <button
                                    onClick={() => { navigate('/settings?tab=modules'); setIsProfileOpen(false); }}
                                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] text-app-surface-onLight dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.05] transition-colors"
                                >
                                    <LayoutGrid className="w-4 h-4" />
                                    <span>Modüller</span>
                                </button>
                                <div className="h-[1px] bg-black/[0.05] dark:bg-white/[0.05] my-1" />
                                <button
                                    data-sr-name="auth_logout"
                                    onClick={onLogout}
                                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] text-red-500 hover:bg-red-500/[0.05] transition-colors"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Çıkış Yap</span>
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className={cn(
                        "flex items-center gap-3.5 p-3.5 rounded-full transition-all duration-200 cursor-pointer select-none",
                        "hover:bg-black/[0.08] dark:hover:bg-white/[0.08] border border-transparent hover:border-black/[0.04] dark:hover:border-white/[0.04]",
                        isProfileOpen && "bg-black/[0.08] dark:bg-white/[0.08]",
                        !isOpen && "justify-center"
                    )}
                >
                    <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-app-primary to-app-primary-muted flex items-center justify-center text-[15px] font-medium text-white shadow-md flex-shrink-0">
                        {user?.name?.[0]}{user?.surname?.[0]}
                    </div>
                    {isOpen && (
                        <div className="flex-1 min-w-0 overflow-hidden">
                            <p data-sr-mask className="text-[15px] font-medium text-app-surface-onLight dark:text-white truncate">
                                {user?.name} {user?.surname}
                            </p>
                            {config?.subscription && (
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[12px] text-app-primary">
                                        {config.subscription.active_subscription?.name || "Ücretsiz Plan"}
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
