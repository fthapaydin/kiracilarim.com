import React, { useState, useEffect } from "react";
import { Navigate, Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { PATHS } from "@/routes/paths";
import {
    Building2,
    Users2,
    Settings,
    Bell,
    Menu,
    X,
    Search,
    ChevronRight,
    LogOut,
    User as UserIcon,
    Ticket,
    Briefcase,
    Sun,
    Moon
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { logout, setAuthSuccess } from "@/features/auth";
import { authService } from "@/features/auth/service";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/hooks";

const PrivateLayout: React.FC = () => {
    const { user, isAuthenticated } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (isAuthenticated && !user) {
            authService.getUser()
                .then(userData => {
                    dispatch(setAuthSuccess({ user: userData, token: localStorage.getItem('token') || '' }));
                })
                .catch(() => {
                    dispatch(logout());
                });
        }
    }, [isAuthenticated, user, dispatch]);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Matches Mobile Bottom Nav (CustomBottomNavBar.dart)
    const navItems = [
        { name: "Kiracılarım", path: PATHS.HOME, icon: Users2 },
        { name: "Abonelik", path: PATHS.SUBSCRIPTION, icon: Ticket },
        { name: "Hizmetler", path: PATHS.REPORTS, icon: Briefcase },
        { name: "Ayarlar", path: PATHS.SETTINGS, icon: Settings },
    ];

    return (
        <div className="min-h-screen bg-app-surface-light dark:bg-app-surface-dark text-app-surface-onLight dark:text-app-surface-onDark flex overflow-hidden font-sans transition-colors duration-300">
            {/* Sidebar - Desktop */}
            <motion.aside
                initial={false}
                animate={{ width: isSidebarOpen ? 280 : 88 }}
                className="hidden lg:flex flex-col bg-app-light-variant dark:bg-[#161922] border-r border-app-light-border dark:border-white/5 relative z-40 transition-all duration-300 ease-in-out"
            >
                {/* Logo Area (Matches Splash Screen Logo) */}
                <div className="h-24 flex items-center px-6 mb-4">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-12 h-12 flex-shrink-0">
                            <img
                                src="/assets/images/app_icon.png"
                                alt="Kiranet Logo"
                                className="w-full h-full object-contain rounded-[14px]"
                            />
                        </div>
                        <AnimatePresence>
                            {isSidebarOpen && (
                                <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="flex flex-col"
                                >
                                    <span className="text-xl font-medium tracking-tight text-app-surface-onLight dark:text-white leading-none">Kiranet</span>
                                    <span className="text-[10px] text-app-light-muted dark:text-white/30  mt-1 uppercase font-medium tracking-[0.1em]">Mülk Yönetimi</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="flex-1 px-4 space-y-2">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={cn(
                                    "flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 group relative",
                                    isActive
                                        ? "bg-app-primary/10 text-app-primary"
                                        : "text-app-light-muted dark:text-white/40 hover:bg-app-light-border dark:hover:bg-white/5 hover:text-app-surface-onLight dark:hover:text-white"
                                )}
                            >
                                <item.icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", isActive ? "text-app-primary" : "text-app-light-subtle dark:text-white/30 group-hover:text-app-surface-onLight dark:group-hover:text-white")} />
                                {isSidebarOpen && (
                                    <span className="font-medium text-sm tracking-tight">{item.name}</span>
                                )}
                                {isActive && (
                                    <motion.div layoutId="nav-pill" className="absolute left-0 w-1 h-6 bg-[#1DA1F2] rounded-r-full" />
                                )}
                                {!isSidebarOpen && (
                                    <div className="absolute left-full ml-4 px-3 py-1.5 bg-app-primary text-white text-[10px] font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 uppercase tracking-[0.15em]">
                                        {item.name}
                                    </div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Collapse Toggle */}
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="absolute -right-3 top-32 w-6 h-6 bg-app-primary rounded-full flex items-center justify-center shadow-lg z-50 hover:scale-110 transition-transform border-4 border-app-surface-light dark:border-app-surface-dark"
                >
                    <ChevronRight className={cn("w-3 h-3 text-white transition-transform duration-300", isSidebarOpen ? "rotate-180" : "rotate-0")} />
                </button>

                {/* User Profile Summary (Cleaned up labels) */}
                <div className="p-4 border-t border-app-light-border dark:border-white/5">
                    <div className={cn(
                        "flex items-center gap-3 p-3 rounded-2xl bg-app-light-variant dark:bg-white/[0.02] border border-app-light-border dark:border-white/5 transition-all group cursor-pointer hover:bg-app-light-border dark:hover:bg-white/5",
                        !isSidebarOpen && "justify-center"
                    )}>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-app-primary to-app-primary-variant flex items-center justify-center text-sm font-medium text-white shadow-md overflow-hidden relative">
                            {user?.name?.[0]}{user?.surname?.[0]}
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        {isSidebarOpen && (
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-app-surface-onLight dark:text-white truncate">{user?.name} {user?.surname}</p>
                                <p className="text-[10px] text-app-light-muted dark:text-white/20 font-medium uppercase tracking-[0.15em] mt-0.5">Yönetici</p>
                            </div>
                        )}
                    </div>
                </div>
            </motion.aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col relative overflow-hidden">
                {/* Header (Cleaned up mock search) */}
                <header className="h-20 bg-app-surface-light/60 dark:bg-[#0F1117]/60 backdrop-blur-2xl border-b border-app-light-border dark:border-white/5 flex items-center justify-between px-6 sm:px-10 z-30">
                    <div className="flex items-center gap-4 flex-1">
                        <button
                            className="lg:hidden p-2 text-app-light-muted dark:text-white/60 hover:text-app-surface-onLight dark:hover:text-white transition-colors"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="relative max-w-md w-full hidden sm:block group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted dark:text-white/20 group-focus-within:text-app-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Mülk veya kiracı ara..."
                                className="w-full bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/5 rounded-2xl py-2.5 pl-11 pr-4 text-sm outline-none focus:border-[#1DA1F2]/30 transition-all placeholder:text-app-light-muted dark:placeholder:text-white/10 text-app-surface-onLight dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-6">
                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-xl bg-app-light-variant dark:bg-white/5 text-app-light-muted dark:text-white/40 hover:text-app-primary dark:hover:text-white transition-all hover:bg-app-light-border dark:hover:bg-white/10 group"
                            title={theme === 'dark' ? 'Aydınlık Mod' : 'Karanlık Mod'}
                        >
                            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>

                        <button className="relative p-2.5 rounded-xl bg-app-light-variant dark:bg-white/5 text-app-light-muted dark:text-white/40 hover:text-app-primary dark:hover:text-white transition-all hover:bg-app-light-border dark:hover:bg-white/10 group">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-app-primary rounded-full border-2 border-app-surface-light dark:border-app-surface-dark" />
                        </button>

                        <div className="h-8 w-[1px] bg-white/5 mx-2 hidden sm:block" />

                        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => navigate('/settings')}>
                            <div className="hidden text-right lg:block">
                                <p className="text-sm font-medium text-app-surface-onLight dark:text-white group-hover:text-app-primary transition-colors">{user?.name}</p>
                                <p className="text-[10px] text-app-light-muted dark:text-white/20 font-medium uppercase tracking-[0.15em]">Aylık Paket</p>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/5 flex items-center justify-center group-hover:border-app-primary/30 transition-all">
                                <UserIcon className="w-5 h-5 text-app-light-muted dark:text-white/40 group-hover:text-app-primary" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-app-surface-light dark:bg-app-surface-dark">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </div>
            </main>

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] lg:hidden"
                        />
                        <motion.aside
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            className="fixed inset-y-0 left-0 w-[80%] max-w-xs bg-[#161922] z-[101] lg:hidden flex flex-col p-6"
                        >
                            <div className="flex items-center justify-between mb-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 flex-shrink-0">
                                        <img
                                            src="/assets/images/app_icon.png"
                                            alt="Kiranet Logo"
                                            className="w-full h-full object-contain rounded-xl"
                                        />
                                    </div>
                                    <span className="text-xl font-bold tracking-tight text-white">Kiranet</span>
                                </div>
                                <button onClick={() => setIsMobileMenuOpen(false)}>
                                    <X className="w-6 h-6 text-white/40" />
                                </button>
                            </div>

                            <nav className="flex-1 space-y-2">
                                {navItems.map((item) => {
                                    const isActive = location.pathname === item.path;
                                    return (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className={cn(
                                                "flex items-center gap-4 px-5 py-4 rounded-2xl transition-all",
                                                isActive
                                                    ? "bg-[#1DA1F2] text-white shadow-lg shadow-[#1DA1F2]/20"
                                                    : "text-white/40 hover:bg-white/5"
                                            )}
                                        >
                                            <item.icon className="w-5 h-5" />
                                            <span className="font-medium text-base">{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </nav>

                            <button
                                onClick={handleLogout}
                                className="mt-auto flex items-center gap-4 px-5 py-4 rounded-2xl text-red-400 hover:bg-red-400/10 transition-all"
                            >
                                <LogOut className="w-5 h-5" />
                                <span className="font-medium">Çıkış Yap</span>
                            </button>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PrivateLayout;