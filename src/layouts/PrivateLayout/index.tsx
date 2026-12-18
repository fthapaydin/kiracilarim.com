import React, { useState, useEffect } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { PATHS } from "@/routes/paths";
import { Users2, Settings, Ticket, Briefcase, ShoppingBag, LifeBuoy, Building2, Wallet, ReceiptText, KeyRound } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { logout, setAuthSuccess, setConfig } from "@/features/auth";
import { authService } from "@/features/auth/service";
import { useAppDispatch, useAppSelector } from "@/hooks";

import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileMenu from "./MobileMenu";
import { TenantLockOverlay } from "@/components/TenantLockOverlay";

const PrivateLayout: React.FC = () => {
    const { user, isAuthenticated, config } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // The stored user may predate fields like `modules` (Aidatlar menu); refresh it once per visit.
    useEffect(() => {
        if (!isAuthenticated || !user) return;
        authService.getUser()
            .then(userData => dispatch(setAuthSuccess({ user: userData, token: localStorage.getItem('token') || '' })))
            .catch(() => { /* keep the stored user; a dead session is handled by the API client */ });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);

    useEffect(() => {
        if (isAuthenticated) {
            if (!user) {
                authService.getUser()
                    .then(userData => {
                        dispatch(setAuthSuccess({ user: userData, token: localStorage.getItem('token') || '' }));
                    })
                    .catch(() => {
                        dispatch(logout());
                    });
            }

            // Fetch Config
            authService.getConfig()
                .then(configResponse => {
                    if (configResponse.success) {
                        dispatch(setConfig(configResponse.payload));
                    }
                })
                .catch(err => console.error("Config fetch error:", err));
        }
    }, [isAuthenticated, user, dispatch]);

    const handleLogout = async () => {
        // End the session on the server too, so a copied token stops working at once.
        try { await authService.logout(); } catch { /* already gone: log out locally anyway */ }
        dispatch(logout());
        navigate('/landing');
    };

    if (!isAuthenticated) {
        return <Navigate to="/landing" replace />;
    }

    const navItems = [
        { name: "Kiracılarım", path: PATHS.HOME, icon: Users2 },
        { name: "Mülklerim", path: PATHS.PROPERTIES, icon: Building2 },
        { name: "Gelir ve giderler", path: PATHS.EXPENSES, icon: Wallet },
        // Always listed: without the DUES module the page explains how to turn it on.
        { name: "Aidatlar", path: PATHS.DUES, icon: ReceiptText, badge: user?.modules?.includes('DUES') ? undefined : "Kapalı" },
        { name: "Kiracı modu", path: PATHS.TENANT_MODE, icon: KeyRound, badge: "Yakında" },
        { name: "Abonelik", path: PATHS.SUBSCRIPTION, icon: Ticket },
        { name: "Siparişlerim", path: PATHS.ORDERS, icon: ShoppingBag },
        { name: "Destek", path: PATHS.SUPPORT, icon: LifeBuoy },
        { name: "Raporlar", path: PATHS.REPORTS, icon: Briefcase },
        { name: "Ayarlar", path: PATHS.SETTINGS, icon: Settings },
    ];

    return (
        <div className="h-screen bg-app-surface-light dark:bg-app-surface-dark text-app-surface-onLight dark:text-app-surface-onDark flex overflow-hidden font-sans transition-colors duration-500">
            {/* Action Need Overlay */}
            {config?.subscription?.action_need && <TenantLockOverlay />}

            {/* Sidebar - Desktop */}
            <Sidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                navItems={navItems}
                user={user}
                onLogout={handleLogout}
            />

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col relative overflow-hidden bg-white dark:bg-[#0F1117]">
                <Header
                    theme={theme || 'light'}
                    toggleTheme={toggleTheme}
                    user={user}
                    setIsMobileMenuOpen={setIsMobileMenuOpen}
                    onProfileClick={() => navigate('/settings')}
                    onLogout={handleLogout}
                />

                {/* Page Content + Optional Right Sidebar */}
                <div className="flex-1 flex overflow-hidden">
                    <div className="flex-1 overflow-y-auto bg-transparent relative z-10 scroll-smooth">
                        <div className="w-full px-6 sm:px-8 py-6 pb-24 lg:pb-6">
                            <Outlet />
                        </div>
                    </div>
                    {/* Portal target for page-specific right sidebar - Desktop */}
                    <div id="right-sidebar-portal" className="hidden lg:block" />
                </div>

                {/* Subtle Background Glows */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-app-primary/[0.04] blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
            </main>

            {/* Mobile Sidebar */}
            <MobileMenu
                isOpen={isMobileMenuOpen}
                setIsOpen={setIsMobileMenuOpen}
                navItems={navItems}
                user={user}
                config={config}
                handleLogout={handleLogout}
            />
        </div>
    );
};

export default PrivateLayout;