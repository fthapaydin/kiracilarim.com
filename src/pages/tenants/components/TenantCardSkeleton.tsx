// TenantCardSkeleton — mirrors TenantCard's exact layout structure
export const TenantCardSkeleton = () => (
    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl overflow-hidden shadow-sm dark:shadow-none animate-pulse">
        {/* Top Identity */}
        <div className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/[0.06] flex-shrink-0" />
            <div className="flex-1 space-y-2 min-w-0">
                <div className="h-3.5 w-32 rounded bg-black/5 dark:bg-white/[0.06]" />
                <div className="h-2.5 w-44 rounded bg-black/5 dark:bg-white/[0.04]" />
            </div>
            <div className="w-14 h-6 rounded-md bg-black/5 dark:bg-white/[0.06] flex-shrink-0" />
        </div>

        <div className="h-px bg-app-light-border dark:bg-white/5" />

        {/* Bottom Metrics */}
        <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex-1 space-y-2">
                <div className="h-2 w-14 rounded bg-black/5 dark:bg-white/[0.04]" />
                <div className="h-3.5 w-20 rounded bg-black/5 dark:bg-white/[0.06]" />
            </div>

            <div className="w-px h-8 bg-app-light-border dark:bg-white/5" />

            <div className="flex-[1.2] flex items-center gap-3">
                <div className="flex-1 space-y-2">
                    <div className="h-2 w-16 rounded bg-black/5 dark:bg-white/[0.04]" />
                    <div className="h-3.5 w-10 rounded bg-black/5 dark:bg-white/[0.06]" />
                </div>
                <div className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/[0.06] flex-shrink-0" />
            </div>

            <div className="w-px h-8 bg-app-light-border dark:bg-white/5" />

            <div className="flex-1 space-y-2">
                <div className="h-2 w-12 rounded bg-black/5 dark:bg-white/[0.04]" />
                <div className="h-3.5 w-16 rounded bg-black/5 dark:bg-white/[0.06]" />
            </div>
        </div>
    </div>
);
