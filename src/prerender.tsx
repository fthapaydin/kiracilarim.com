// Build-time only (scripts/build.mjs): renders the public pages to HTML text.
import { renderToString } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StaticRouter } from 'react-router-dom';
import { ThemeProvider } from './components/ThemeProvider';
import LandingPage from './pages/landing';
import RentIncreasePage from './pages/tools/RentIncreasePage';
import ReceiptPage from './pages/tools/ReceiptPage';

export { seoPages, SITE_URL } from './seo';

const pages: Record<string, () => React.ReactElement> = {
    '/': () => <LandingPage />,
    '/kira-artisi-hesaplama/': () => <RentIncreasePage />,
    '/kira-makbuzu/': () => <ReceiptPage />,
};

export const render = (path: string) => renderToString(
    <QueryClientProvider client={new QueryClient()}>
        <ThemeProvider>
            <StaticRouter location={path}>{pages[path]()}</StaticRouter>
        </ThemeProvider>
    </QueryClientProvider>
);
