import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, LogOut, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
    name: string;
    path: string;
    icon: LucideIcon;
}

interface MobileMenuProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    navItems: NavItem[];
    handleLogout: () => void;
}

const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, setIsOpen, navItems, handleLogout }) => {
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
                        className="fixed inset-0 bg-[#0F1117]/80 backdrop-blur-md z-[100] lg:hidden"
                    />
                    <motion.aside
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-y-4 left-4 w-[85%] max-w-xs bg-white/95 dark:bg-[#161922]/95 backdrop-blur-2xl z-[101] lg:hidden flex flex-col p-8 rounded-[32px] shadow-2xl border border-white/20 dark:border-white/5"
                    >
                        <div className="flex items-center justify-between mb-12">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 flex-shrink-0">
                                    <img
                                        src="/assets/images/app_icon.png"
                                        alt="Logo"
                                        className="w-full h-full object-contain rounded-2xl shadow-lg"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xl font-medium tracking-tight text-app-surface-onLight dark:text-white">Kiranet</span>
                                    <span className="text-[10px] text-app-light-muted dark:text-white/30 font-medium uppercase tracking-[0.1em]">Mülk Yönetimi</span>
                                </div>
                            </div>
                            <button 
                                onClick={() => setIsOpen(false)}
                                className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-app-light-muted dark:text-white/40"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <nav className="flex-1 space-y-3">
                            {navItems.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        onClick={() => setIsOpen(false)}
                                        className={cn(
                                            "flex items-center gap-5 px-6 py-5 rounded-[24px] transition-all duration-300",
                                            isActive
                                                ? "bg-app-primary text-white shadow-xl shadow-app-primary/20 scale-[1.02]"
                                                : "text-app-light-muted dark:text-white/40 hover:bg-black/5 dark:hover:bg-white/5"
                                        )}
                                    >
                                        <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-app-light-subtle dark:text-white/30")} />
                                        <span className="font-medium text-[16px]">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </nav>

                        <button
                            onClick={handleLogout}
                            className="mt-auto flex items-center gap-5 px-6 py-5 rounded-[24px] text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all font-medium text-[16px] group"
                        >
                            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                            <span>Oturumu Kapat</span>
                        </button>
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
};

export default MobileMenu;
