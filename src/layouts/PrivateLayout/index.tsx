import React, { lazy, useState, useEffect } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { PATHS } from "@/routes/paths";
import { Users2, Settings, Ticket, Briefcase, LifeBuoy, Building2, Wallet, ReceiptText, KeyRound } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { logout, updateUser, setConfig } from "@/features/auth";
import { authService } from "@/features/auth/service";
import { useAppDispatch, useAppSelector } from "@/hooks";

import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileMenu from "./MobileMenu";
import { TenantLockOverlay } from "@/components/TenantLockOverlay";

const LandingPage = lazy(() => import("@/pages/landing"));

const PrivateLayout: React.FC = () => {
    const { user, isAuthenticated, config } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { theme, toggleTheme } = useTheme();

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Refresh the profile once without treating a late response as a new login.
    const hasProfile = !!user;
    useEffect(() => {
        if (!isAuthenticated) return;
        let active = true;
        authService.getUser()
            .then(profile => { if (active) dispatch(updateUser(profile)); })
            .catch(() => {
                if (active && !hasProfile) dispatch(logout());
            });
        authService.getConfig()
            .then(result => {
                if (active && result.success) dispatch(setConfig(result.payload));
            })
            .catch(err => { if (active) console.error("Config fetch error:", err); });
        return () => { active = false; };
        // Profile availability is captured when the session starts.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, dispatch]);

    const handleLogout = async () => {
        // End the session on the server too, so a copied token stops working at once.
        try { await authService.logout(); } catch { /* already gone: log out locally anyway */ }
        dispatch(logout());
        navigate(PATHS.HOME);
    };

    if (!isAuthenticated) {
        // The public home page: same address for visitors and search engines.
        return pathname === PATHS.HOME ? <LandingPage /> : <Navigate to={PATHS.HOME} replace />;
    }

    const navItems = [
        { name: "Kiracılarım", path: PATHS.HOME, icon: Users2 },
        { name: "Mülklerim", path: PATHS.PROPERTIES, icon: Building2 },
        { name: "Gelir ve giderler", path: PATHS.EXPENSES, icon: Wallet },
        { name: "Raporlar", path: PATHS.REPORTS, icon: Briefcase },
        // Always listed: without the DUES module the page explains how to turn it on.
        { name: "Aidatlar", path: PATHS.DUES, icon: ReceiptText, badge: user?.modules?.includes('DUES') ? undefined : "Kapalı" },
        // Only for people who rent themselves; the page points them to the mobile app.
        ...(user?.user_type === 'TENANT' || user?.modules?.includes('TENANT')
            ? [{ name: "Kiracı modu", path: PATHS.TENANT_MODE, icon: KeyRound }]
            : []),
        { name: "Abonelik", path: PATHS.SUBSCRIPTION, icon: Ticket },
        { name: "Destek", path: PATHS.SUPPORT, icon: LifeBuoy },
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