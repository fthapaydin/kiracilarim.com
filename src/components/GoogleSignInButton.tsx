// "Google ile devam et" on the sign-in and sign-up pages.
// Uses Google Identity Services and sends the ID token to POST /auth/google (Java GoogleAuthRequest).
// Renders nothing until VITE_GOOGLE_CLIENT_ID is set (the Google Cloud "Web application" client ID).
import { useEffect, useRef, useState } from 'react';
import { authService, GOOGLE_CLIENT_ID } from '@/features/auth/service';
import type { LoginResponse } from '@/features/auth/service';

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let scriptPromise: Promise<void> | undefined;

interface GsiApi {
    accounts: {
        id: {
            initialize: (o: Record<string, unknown>) => void;
            renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
        };
    };
}

const gsi = () => (window as unknown as { google?: GsiApi }).google;

// Loaded once, and only on pages that show the button.
function loadGoogleScript(): Promise<void> {
    if (gsi()?.accounts?.id) return Promise.resolve();
    scriptPromise ??= new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = SCRIPT_SRC;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => {
            scriptPromise = undefined;
            reject(new Error('Google ile giriş şu anda yüklenemedi.'));
        };
        document.head.appendChild(script);
    });
    return scriptPromise;
}

/** text: Google's label key, "signin_with", "signup_with" or "continue_with". */
export function GoogleSignInButton({ text = 'continue_with', onSession, onError, dividerLabel = 'veya e-posta ile' }: {
    text?: 'signin_with' | 'signup_with' | 'continue_with';
    onSession: (session: LoginResponse) => void;
    onError: (message: string) => void;
    dividerLabel?: string;
}) {
    const container = useRef<HTMLDivElement>(null);
    const [busy, setBusy] = useState(false);
    // Google keeps the first callback; point it at the latest props.
    const handlers = useRef({ onSession, onError });
    handlers.current = { onSession, onError };

    useEffect(() => {
        if (!GOOGLE_CLIENT_ID) return undefined;
        let cancelled = false;
        loadGoogleScript()
            .then(() => {
                const api = gsi();
                if (cancelled || !container.current || !api) return;
                api.accounts.id.initialize({
                    client_id: GOOGLE_CLIENT_ID,
                    ux_mode: 'popup',
                    callback: async ({ credential }: { credential: string }) => {
                        handlers.current.onError('');
                        setBusy(true);
                        try {
                            handlers.current.onSession(await authService.googleSignIn(credential));
                        } catch (err) {
                            const e = err as { response?: { data?: { message?: string } }; message?: string };
                            handlers.current.onError(e.response?.data?.message || 'Google ile giriş yapılamadı. Lütfen tekrar deneyin.');
                        } finally {
                            setBusy(false);
                        }
                    },
                });
                api.accounts.id.renderButton(container.current, {
                    type: 'standard',
                    theme: document.documentElement.classList.contains('dark') ? 'filled_black' : 'outline',
                    size: 'large',
                    shape: 'pill',
                    text,
                    locale: 'tr',
                    width: Math.min(container.current.offsetWidth || 360, 400),
                });
            })
            .catch((err: Error) => { if (!cancelled) handlers.current.onError(err.message); });
        return () => { cancelled = true; };
    }, [text]);

    if (!GOOGLE_CLIENT_ID) return null;

    return (
        <div data-google-signin>
            <div className={busy ? 'pointer-events-none opacity-60' : undefined}>
                {/* Google's frame is always light; under a dark color-scheme the browser paints it an opaque white background. */}
                <div ref={container} className="[color-scheme:light] w-full max-w-[400px] min-h-[44px] mx-auto flex justify-center" />
            </div>
            {busy && <p className="mt-2 text-center text-xs text-app-light-muted dark:text-white/40">Google ile giriş yapılıyor…</p>}
            <div className="mt-5 flex items-center gap-3 text-xs text-app-light-muted dark:text-white/30">
                <span className="h-px flex-1 bg-app-light-border dark:bg-white/10" />
                {dividerLabel}
                <span className="h-px flex-1 bg-app-light-border dark:bg-white/10" />
            </div>
        </div>
    );
}
