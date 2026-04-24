import React from "react";
import { useLocation } from "react-router-dom";
import { Sun, Moon, Bell, Menu, ChevronRight } from "lucide-react";
import { PATHS } from "@/routes/paths";
import { cn } from "@/lib/utils";

interface HeaderProps {
    theme: string;
    toggleTheme: () => void;
    user: any;
    setIsMobileMenuOpen: (open: boolean) => void;
    onProfileClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, toggleTheme, user, setIsMobileMenuOpen, onProfileClick }) => {
    const location = useLocation();

    // Breadcrumb / Title Logic
    const getBreadcrumbs = () => {
        const pathSegments = location.pathname.split('/').filter(Boolean);

        // Main page mapping
        const mainPages: Record<string, string> = {
            [PATHS.HOME]: "Kiracılarım",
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
            "sticky top-0 z-40 w-full h-[64px] flex items-center justify-between px-8 sm:px-10",
            "bg-white/90 dark:bg-[#0F1117]/90 backdrop-blur-2xl",
            "border-b border-black/[0.1] dark:border-white/10",
            "transition-all duration-300"
        )}>
            <div className="flex items-center gap-6">
                <button
                    className="lg:hidden p-2 text-app-light-muted dark:text-white/60 hover:text-app-primary transition-colors"
                    onClick={() => setIsMobileMenuOpen(true)}
                >
                    <Menu className="w-6 h-6" />
                </button>

                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2">
                    {breadcrumbs.map((crumb, i) => (
                        <React.Fragment key={crumb.path}>
                            {i > 0 && <ChevronRight className="w-4 h-4 text-app-light-muted dark:text-white/20" />}
                            <h1 className={cn(
                                "text-[19px] font-medium tracking-tight",
                                i === breadcrumbs.length - 1
                                    ? "text-app-surface-onLight dark:text-white"
                                    : "text-app-light-muted dark:text-white/40"
                            )}>
                                {crumb.name}
                            </h1>
                        </React.Fragment>
                    ))}
                </nav>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                        onClick={toggleTheme}
                        className="p-2.5 text-app-light-muted dark:text-white/40 hover:text-app-primary dark:hover:text-white transition-all rounded-full hover:bg-black/5 dark:hover:bg-white/5"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>

                    <button className="relative p-2.5 text-app-light-muted dark:text-white/40 hover:text-app-primary dark:hover:text-white transition-all rounded-full hover:bg-black/5 dark:hover:bg-white/5">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117] shadow-sm" />
                    </button>
                </div>

                <div className="h-6 w-[1px] bg-black/[0.08] dark:bg-white/10 mx-2" />

                {/* Profile Trigger */}
                <div
                    className="flex items-center gap-3 group cursor-pointer select-none"
                    onClick={onProfileClick}
                >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-app-primary to-app-primary-muted flex items-center justify-center text-[12px] font-medium text-white shadow-md transition-all duration-300 group-hover:scale-110 group-hover:shadow-app-primary/20">
                        {user?.name?.[0]}{user?.surname?.[0]}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
