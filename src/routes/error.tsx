/** Shown instead of a blank page when a screen fails to draw or load. */
export default function RouteError() {
    return (
        <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center bg-white dark:bg-[#0F1117] text-app-surface-onLight dark:text-white">
            <h1 className="text-xl font-medium">Bu sayfa açılamadı</h1>
            <p className="text-sm text-app-light-muted dark:text-white/50 max-w-sm">Beklenmeyen bir sorun oluştu. Sayfayı yenileyin; sorun sürerse ana sayfaya dönün.</p>
            <div className="flex gap-3">
                <button type="button" onClick={() => window.location.reload()} className="cursor-pointer px-5 py-3 rounded-2xl bg-app-primary text-white text-sm font-medium">Yenile</button>
                <a href="/" className="px-5 py-3 rounded-2xl border border-app-light-border dark:border-white/10 text-sm font-medium">Ana sayfa</a>
            </div>
        </main>
    );
}
