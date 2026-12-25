// Titles, descriptions and structured data of the pages search engines may index.
// scripts/build.mjs writes them, with the page's real text, into static HTML files.
import { faq, links } from './pages/landing/content';
import { rentIncreaseFaq, receiptFaq } from './pages/tools/content';

export const SITE_URL = 'https://kira.fatalsoft.com.tr';

export interface SeoPage {
    path: string;
    title: string;
    description: string;
    jsonLd: object[];
}

const faqPage = (items: readonly { q: string; a: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
});

const freeTool = (name: string, path: string, description: string) => ({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url: SITE_URL + path,
    description,
    inLanguage: 'tr',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' },
});

const home = 'Ev sahipleri için kira takip uygulaması. Ödenen, bekleyen ve geciken kiraları, sözleşmeleri, aidat ve giderleri tek yerden takip edin. Ücretsiz başlayın.';
const increase = 'Yeni kiranızı ve yasal üst sınırı hesaplayın. TÜFE 12 aylık ortalamaya göre kira artış hesaplama aracı, örnek hesap ve sık sorulan sorular.';
const receipt = 'Kira makbuzunu ücretsiz hazırlayın, PDF olarak kaydedin veya WhatsApp’tan gönderin. Üyelik gerekmez, bilgileriniz sunucuya gönderilmez.';

export const seoPages: SeoPage[] = [
    {
        path: '/',
        title: 'Kira Takip Uygulaması ve Kiracı Takibi | Kiranet',
        description: home,
        jsonLd: [
            {
                '@context': 'https://schema.org',
                '@type': 'Organization',
                name: 'Kiranet',
                url: `${SITE_URL}/`,
                logo: `${SITE_URL}/logo-192.png`,
                email: links.email,
                sameAs: [links.play],
            },
            { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Kiranet', url: `${SITE_URL}/`, inLanguage: 'tr' },
            {
                '@context': 'https://schema.org',
                '@type': 'SoftwareApplication',
                name: 'Kiranet',
                description: home,
                applicationCategory: 'FinanceApplication',
                operatingSystem: 'Android, Web',
                url: `${SITE_URL}/`,
                installUrl: links.play,
                offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' },
            },
            faqPage(faq.items),
        ],
    },
    {
        path: '/kira-artisi-hesaplama/',
        title: 'Kira Artışı Hesaplama 2026 (TÜFE) | Kiranet',
        description: increase,
        jsonLd: [freeTool('Kira artışı hesaplama', '/kira-artisi-hesaplama/', increase), faqPage(rentIncreaseFaq)],
    },
    {
        path: '/kira-makbuzu/',
        title: 'Kira Makbuzu Oluşturma: Ücretsiz PDF Örneği | Kiranet',
        description: receipt,
        jsonLd: [freeTool('Kira makbuzu oluşturma', '/kira-makbuzu/', receipt), faqPage(receiptFaq)],
    },
];

export const seoTitle = (path: string) => seoPages.find((p) => p.path === path)?.title ?? 'Kiranet';
