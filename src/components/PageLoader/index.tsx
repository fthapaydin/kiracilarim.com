import React from 'react';
import { motion } from 'framer-motion';

const PageLoader = () => (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-app-surface-light dark:bg-app-surface-dark z-[9999] transition-colors duration-500">
        <div className="relative flex items-center justify-center">
            {/* Outer rotating ring */}
            <div className="w-24 h-24 border-4 border-app-light-border dark:border-white/5 rounded-full"></div>
            
            {/* Inner animated ring */}
            <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="absolute w-24 h-24 border-4 border-transparent border-t-app-primary rounded-full"
            />

            {/* Center Logo Area */}
            <div className="absolute w-14 h-14 bg-app-primary rounded-2xl flex items-center justify-center shadow-xl shadow-app-primary/20 overflow-hidden">
                <img 
                    src="/assets/images/app_icon.png" 
                    alt="Kiranet" 
                    className="w-full h-full object-contain p-1"
                />
            </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-1.5">
            <h3 className="text-2xl font-bold text-app-surface-onLight dark:text-white tracking-tight">Kiranet</h3>
            <div className="flex items-center gap-1.5">
                <span className="text-xs text-app-light-muted dark:text-white/40 font-bold uppercase tracking-widest">Başlatılıyor</span>
                <span className="flex gap-1 mt-0.5">
                    <span className="w-1 h-1 bg-app-primary rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1 h-1 bg-app-primary rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1 h-1 bg-app-primary rounded-full animate-bounce"></span>
                </span>
            </div>
        </div>
    </div>
);

export default PageLoader;
