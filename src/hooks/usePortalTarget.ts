import { useState, useEffect } from 'react';

export function usePortalTarget() {
    const [target, setTarget] = useState<Element | null>(null);

    useEffect(() => {
        const updateTarget = () => {
            const isMobile = window.innerWidth < 1024;
            const targetId = isMobile ? 'right-sidebar-portal-mobile' : 'right-sidebar-portal';
            setTarget(document.getElementById(targetId));
        };

        updateTarget();
        window.addEventListener('resize', updateTarget);
        
        // Also observe DOM changes because the mobile portal is inside AnimatePresence
        const observer = new MutationObserver(updateTarget);
        observer.observe(document.body, { childList: true, subtree: true });

        return () => {
            window.removeEventListener('resize', updateTarget);
            observer.disconnect();
        };
    }, []);

    return target;
}
