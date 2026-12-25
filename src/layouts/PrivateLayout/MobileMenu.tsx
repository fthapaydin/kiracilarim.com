import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, LogOut, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
    group: string;
    name: string;
    path: string;
    icon: LucideIcon;
    badge?: string;
}

interface MobileMenuProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    navItems: NavItem[];
    user: any;
    config: any;
    handleLogout: () => void;
}

const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, setIsOpen, navItems, user, config, handleLogout }) => {
    const location = useLocation();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 bg-[#0F1117]/80 z-[100] lg:hidden"
                    />
                    <motion.aside
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
                        className="fixed inset-y-0 left-0 w-[280px] bg-white dark:bg-[#161922] z-[101] lg:hidden flex flex-col border-r border-black/[0.05] dark:border-white/[0.05] shadow-[20px_0_50px_rgba(0,0,0,0.1)]"
                    >
                        {/* Glassmorphism Header */}
                        <div className="p-6 pt-10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white dark:bg-white/10 rounded-xl flex items-center justify-center shadow-lg border border-black/5 dark:border-white/5">
                                    <img
                                        src="/logo-192.png"
                                        alt="Logo"
                                        className="w-full h-full rounded-xl  object-contain"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[17px] font-semibold text-app-surface-onLight dark:text-white tracking-tight">Kiranet</span>
                                    <span className="text-[10px] text-app-light-muted dark:text-white/30  tracking-wider">Mülk Yönetimi</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-10 h-10 rounded-full bg-black/[0.03] dark:bg-white/[0.03] flex items-center justify-center text-app-light-muted dark:text-white/40 hover:bg-black/[0.06] dark:hover:bg-white/[0.06] transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                            {navItems.map((item, i) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <React.Fragment key={item.path}>
                                    {item.group !== navItems[i - 1]?.group && (
                                        <p className={cn("px-4 pb-1 text-[12px] font-medium text-app-light-muted dark:text-white/40", i > 0 && "pt-4")}>{item.group}</p>
                                    )}
                                    <Link
                                        to={item.path}
                                        onClick={() => setIsOpen(false)}
                                        className={cn(
                                            "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300",
                                            isActive
                                                ? "bg-app-primary text-white shadow-lg shadow-app-primary/20"
                                                : "text-app-light-muted dark:text-white/50 hover:bg-black/[0.03] dark:hover:bg-white/[0.03]"
                                        )}
                                    >
                                        <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "opacity-70")} />
                                        <span className="font-medium text-[15px]">{item.name}</span>
                                        {item.badge && (
                                            <span className="ml-auto px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-600 dark:text-amber-400 text-[11px] font-semibold">{item.badge}</span>
                                        )}
                                    </Link>
                                    </React.Fragment>
                                );
                            })}
                        </nav>

                        {/* User Profile & Actions */}
                        <div className="p-4 space-y-2 border-t border-black/[0.05] dark:border-white/[0.05] bg-black/[0.01] dark:bg-white/[0.01]">
                            {/* Profile Info */}
                            <div className="flex items-center gap-3.5 p-3.5">
                                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-app-primary to-app-primary-muted flex items-center justify-center text-[15px] font-medium text-white shadow-md flex-shrink-0">
                                    {user?.name?.[0]}{user?.surname?.[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p data-sr-mask className="text-[15px] font-medium text-app-surface-onLight dark:text-white truncate">
                                        {user?.name} {user?.surname}
                                    </p>
                                    {config?.subscription && (
                                        <p className="text-[10px] text-app-primary font-medium mt-0.5">
                                            {config.subscription.active_subscription?.name || "Ücretsiz Plan"}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <button
                                data-sr-name="auth_logout"
                                onClick={handleLogout}
                                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-red-500 hover:bg-red-500/10 transition-all font-medium text-[15px] group"
                            >
                                <LogOut className="w-5 h-5" />
                                <span>Oturumu Kapat</span>
                            </button>
                        </div>
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
};

export default MobileMenu;
