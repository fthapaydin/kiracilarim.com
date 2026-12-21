import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

// Exercise the actual interceptors and Redux store without a server or telemetry.
async function app(cookie) {
    const { outputFiles } = await build({
        stdin: {
            resolveDir: process.cwd(),
            contents: `
            export { default as api } from './src/lib/api-client';
            export { store, persistor } from './src/store';
            export { setAuthSuccess, logout } from './src/features/auth';
        `,
        },
        tsconfig: 'tsconfig.app.json',
        bundle: true,
        platform: 'node',
        format: 'cjs',
        write: false,
        define: { 'import.meta.env': JSON.stringify({ PROD: cookie }) },
        plugins: [
            {
                name: 'mock-replay',
                setup(b) {
                    b.onResolve(
                        { filter: /redux-persist.*storage.session$/ },
                        () => ({ path: 'storage', namespace: 'session' }),
                    );
                    b.onLoad({ filter: /.*/, namespace: 'session' }, () => ({
                        contents:
                            'export default {getItem: async k=>self.sessionStorage.getItem(k), setItem: async(k,v)=>self.sessionStorage.setItem(k,v), removeItem: async k=>self.sessionStorage.removeItem(k)}',
                    }));
                    b.onResolve(
                        { filter: /^@session-replay\/browser$/ },
                        () => ({ path: 'mock', namespace: 'mock' }),
                    );
                    b.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({
                        contents:
                            'export const SessionReplay = { reset: onReset }',
                    }));
                },
            },
        ],
    });
    let resets = 0;
    const data = new Map();
    const storage = {
        getItem: (k) => data.get(k) ?? null,
        setItem: (k, v) => data.set(k, v),
        removeItem: (k) => data.delete(k),
    };
    const module = { exports: {} };
    const { createRequire } = await import('node:module');
    new Function(
        'module',
        'exports',
        'require',
        'localStorage',
        'self',
        'onReset',
        outputFiles[0].text,
    )(
        module,
        module.exports,
        createRequire(import.meta.url),
        storage,
        { sessionStorage: storage },
        () => resets++,
    );
    const { store, api, persistor, setAuthSuccess, logout } = module.exports;
    await new Promise((resolve) =>
        persistor.subscribe(() => {
            if (persistor.getState().bootstrapped) resolve();
        }),
    );
    return {
        api,
        store,
        persistor,
        resets: () => resets,
        logout: () => store.dispatch(logout()),
        login: () =>
            store.dispatch(setAuthSuccess({ user: { id: 7 }, token: 'test' })),
    };
}
const fail = (config, status = 401, data) =>
    Promise.reject({ config, response: { status, data } });

test('parallel expiry ends one session, clears persisted auth, and ignores anonymous failures', async () => {
    const a = await app(true);
    let refresh = 0;
    a.api.defaults.adapter = (config) => {
        if (config.url === '/auth/refresh') refresh++;
        return fail(config);
    };
    await assert.rejects(a.api.post('/auth/login'));
    assert.equal(a.resets(), 0);
    a.login();
    await Promise.allSettled(
        ['/auth/me', '/v1/config', '/tenants'].map((url) => a.api.get(url)),
    );
    await a.persistor.flush();
    assert.equal(refresh, 1);
    assert.equal(a.store.getState().auth.isAuthenticated, false);
    a.logout();
    await assert.rejects(a.api.get('/tenants'));
    assert.equal(a.resets(), 1);
    assert.equal(refresh, 1);
});

test('renewal preserves identity, business 403 is harmless, stale errors cannot end a new login', async () => {
    const a = await app(true);
    a.login();
    let release;
    let refresh = 0;
    a.api.defaults.adapter = (config) => {
        if (config.url === '/slow')
            return new Promise((_, reject) => {
                release = () => reject({ config, response: { status: 401 } });
            });
        if (config.url === '/denied')
            return fail(config, 403, { message: 'denied' });
        if (config.url === '/auth/refresh') refresh++;
        else if (!config._retried) return fail(config);
        return Promise.resolve({ config, data: {} });
    };
    const slow = a.api.get('/slow');
    await Promise.all([a.api.get('/auth/me'), a.api.get('/v1/config')]);
    await assert.rejects(a.api.get('/denied'));
    assert.equal(refresh, 1);
    assert.equal(a.resets(), 0);
    a.logout();
    a.login();
    release();
    await assert.rejects(slow);
    assert.equal(a.store.getState().auth.isAuthenticated, true);
    assert.equal(a.resets(), 1);
});
test('header mode signs out once on bare 403 without refreshing', async () => {
    const a = await app(false);
    a.login();
    let calls = 0;
    a.api.defaults.adapter = (config) => {
        calls++;
        return fail(config, 403);
    };
    await assert.rejects(a.api.get('/auth/me'));
    assert.equal(calls, 1);
    assert.equal(a.resets(), 1);
});
