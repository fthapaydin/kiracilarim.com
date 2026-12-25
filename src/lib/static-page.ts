import { useLayoutEffect } from 'react';

/**
 * Public pages arrive with their text already in the HTML (#static-page, written
 * by scripts/build.mjs) so search engines and slow phones see it without
 * JavaScript. The live page removes it in the same paint it appears in.
 */
export const useStaticPageCleanup = () => {
    useLayoutEffect(() => { document.getElementById('static-page')?.remove(); }, []);
};
