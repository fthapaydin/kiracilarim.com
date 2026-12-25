import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LayoutGrid, Sun, Moon, Bell, Menu, ChevronRight, ChevronLeft, Loader2, LogOut, Settings } from "lucide-react";
import { PATHS } from "@/routes/paths";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/hooks";
import { User } from "@/features/auth/types";
import { NotificationsPanel } from "@/components/NotificationsPanel";
import { AnimatePresence, motion } from "framer-motion";

interface HeaderProps {
    theme: string;
    toggleTheme: () => void;
    user: User | null;
    setIsMobileMenuOpen: (open: boolean) => void;
    onProfileClick: () => void;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme, user, setIsMobileMenuOpen, onLogout }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { config } = useAppSelector((state) => state.auth);
    const { headerTitle, showBackButton, isHeaderLoading } = useAppSelector((state) => state.ui);
    const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);
    const [isProfileOpen, setIsProfileOpen] = React.useState(false);

    // Breadcrumb / Title Logic
    const getBreadcrumbs = () => {
        if (headerTitle) return [{ name: headerTitle, path: location.pathname }];

        const pathSegments = location.pathname.split('/').filter(Boolean);
        const mainPages: Record<string, string> = {
            [PATHS.HOME]: "Kiracılarım",
            [PATHS.PROPERTIES]: "Mülklerim",
            [PATHS.EXPENSES]: "Gelir ve giderler",
            [PATHS.DUES]: "Aidatlar",
            [PATHS.TENANT_MODE]: "Kiracı modu",
            [PATHS.SUBSCRIPTION]: "Abonelik",
            [PATHS.REPORTS]: "Raporlar",
            [PATHS.SETTINGS]: "Ayarlar",
        };

        if (pathSegments.length === 0) return [{ name: "Kiracılarım", path: "/" }];
        const mainTitle = mainPages[location.pathname] || "Kiracılarım";
        return [{ name: mainTitle, path: location.pathname }];
    };

    const breadcrumbs = getBreadcrumbs();

    return (
        <header className={cn(
            "sticky top-0 z-40 w-full h-[64px] flex items-center justify-between px-4",
            "bg-white/90 dark:bg-[#0F1117]/90 backdrop-blur-2xl",
            "border-b border-black/[0.1] dark:border-white/10",
            "transition-all duration-300"
        )}>
            <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
                <div className="flex items-center gap-3">
                    <button
                        className="lg:hidden p-2 text-app-light-muted dark:text-white/60 hover:text-app-primary transition-colors"
                        onClick={() => setIsMobileMenuOpen(true)}
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    {showBackButton && (
                        <button
                            onClick={() => navigate(-1)}
                            className="cursor-pointer p-2 -ml-2 rounded-full text-app-light-muted dark:text-white/40 hover:text-app-primary hover:bg-black/5 dark:hover:bg-white/5 transition-all mr-1 group"
                        >
                            <ChevronLeft className="w-6 h-6 group-active:scale-90 transition-transform" />
                        </button>
                    )}
                </div>

                {/* Breadcrumbs / Title */}
                {isHeaderLoading ? (
                    <div className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-app-light-muted dark:text-white/30" />
                    </div>
                ) : (
                    <nav className="flex items-center gap-2 min-w-0">
                        {breadcrumbs.map((crumb, i) => (
                            <React.Fragment key={i}>
                                {i > 0 && <ChevronRight className="w-4 h-4 text-app-light-muted dark:text-white/20 flex-shrink-0" />}
                                <h1
                                    data-sr-mask={headerTitle && location.pathname.startsWith('/tenant/') ? '' : undefined}
                                    className={cn(
                                    "text-[16px] md:text-[19px] font-medium truncate",
                                    i === breadcrumbs.length - 1
                                        ? "text-app-surface-onLight dark:text-white"
                                        : "text-app-light-muted dark:text-white/40"
                                )}>
                                    {crumb.name}
                                </h1>
                            </React.Fragment>
                        ))}
                    </nav>
                )}
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                        onClick={toggleTheme}
                        className="cursor-pointer p-2.5 text-app-light-muted dark:text-white/40 hover:text-app-primary dark:hover:text-white transition-all rounded-full hover:bg-black/5 dark:hover:bg-white/5"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>

                    <div className="relative">
                        <button
                            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                            className={cn(
                                "cursor-pointer relative p-2.5 transition-all rounded-full hover:bg-black/5 dark:hover:bg-white/5",
                                isNotificationsOpen ? "text-app-primary bg-black/5 dark:bg-white/5" : "text-app-light-muted dark:text-white/40 hover:text-app-primary dark:hover:text-white"
                            )}
                        >
                            <Bell className="w-5 h-5" />
                            {config && config.unread_notifications_count > 0 && (
                                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117] shadow-sm" />
                            )}
                        </button>

                        <NotificationsPanel
                            isOpen={isNotificationsOpen}
                            onClose={() => setIsNotificationsOpen(false)}
                        />
                    </div>
                </div>

                <div className="h-6 w-[1px] bg-black/[0.08] dark:bg-white/10 mx-2" />

                {/* Profile Trigger */}
                <div className="relative">
                    <div
                        className="flex items-center gap-3 group cursor-pointer select-none"
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                    >
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-app-primary to-app-primary-muted flex items-center justify-center text-[12px] font-medium text-white shadow-md transition-all duration-300 group-hover:scale-110 group-hover:shadow-app-primary/20">
                            {user?.name?.[0]}{user?.surname?.[0]}
                        </div>
                    </div>

                    <AnimatePresence>
                        {isProfileOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.2 }}
                                className={cn(
                                    "absolute top-full right-0 mt-3 p-2 w-48 rounded-2xl z-50",
                                    "bg-white dark:bg-[#1a1d25]",
                                    "border border-black/[0.08] dark:border-white/10",
                                    "shadow-2xl shadow-black/10"
                                )}
                            >
                                <div className="flex flex-col gap-1">
                                    <button
                                        onClick={() => { navigate('/settings'); setIsProfileOpen(false); }}
                                        className="cursor-pointer flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] text-app-surface-onLight dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.05] transition-colors"
                                    >
                                        <Settings className="w-4 h-4" />
                                        <span>Ayarlar</span>
                                    </button>
                                    <button
                                        onClick={() => { navigate('/settings?tab=modules'); setIsProfileOpen(false); }}
                                        className="cursor-pointer flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] text-app-surface-onLight dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.05] transition-colors"
                                    >
                                        <LayoutGrid className="w-4 h-4" />
                                        <span>Modüller</span>
                                    </button>
                                    <div className="h-[1px] bg-black/[0.05] dark:bg-white/[0.05] my-1" />
                                    <button
                                        data-sr-name="auth_logout"
                                        onClick={onLogout}
                                        className="cursor-pointer flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] text-red-500 hover:bg-red-500/[0.05] transition-colors"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span>Çıkış Yap</span>
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </header>
    );
};

export default Header;
