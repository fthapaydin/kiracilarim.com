// Web sessions: production builds keep the tokens in httpOnly cookies set by the API
// (header X-Auth-Mode: cookie), so page scripts never see them. The dev server talks
// to the API from another site (localhost), where those cookies are not sent, so it
// keeps the Authorization header unless VITE_AUTH_MODE=cookie.
const mode = import.meta.env.VITE_AUTH_MODE as string | undefined;

export const AUTH_COOKIE_MODE = mode === 'cookie' || (import.meta.env.PROD && mode !== 'header');

/** Stored in place of a token in cookie mode: "signed in", without the secret itself. */
export const COOKIE_MARKER = 'cookie-session';
