// Shared frame of the free public tools: menu, title, tool, text, questions, call to action.
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStaticPageCleanup } from '@/lib/static-page';
import { cn } from '@/lib/utils';
import { PATHS } from '@/routes/paths';
import { seoTitle } from '@/seo';
import { brand, links, nav } from '../landing/content';
import { color, control, line, radius, space, surface, type } from '../landing/design';
import { Button, Container, Heading, LandingShell, Panel, Section, Text } from '../landing/components/primitives';
import { Footer } from '../landing/components/sections';

export const field = cn('mt-1.5 w-full h-12 px-4 border outline-none focus:border-app-primary dark:[color-scheme:dark]', radius.control, line.border, surface.raised, color.fg, type.body);

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
    return (
        <label className="block">
            <span className={cn(type.small, 'font-medium', color.fg)}>{label}</span>
            {children}
            {(error || hint) && <span className={cn('block mt-1.5', type.small, error ? 'text-red-600 dark:text-red-400' : color.muted)}>{error || hint}</span>}
        </label>
    );
}

export function ToolPage({ path, title, intro, tool, children, faq, cta }: {
    path: string; title: string; intro: string; tool: React.ReactNode; children: React.ReactNode;
    faq: readonly { q: string; a: string }[]; cta: string;
}) {
    useStaticPageCleanup();
    useEffect(() => { document.title = seoTitle(path); }, [path]);

    return (
        <LandingShell>
            <header className={cn('border-b', surface.page, line.border)}>
                <Container className="h-16 flex items-center justify-between gap-3">
                    <Link to={PATHS.HOME} className={cn('flex items-center gap-2.5', control.focus)}>
                        <img src={brand.logo} alt="" width={32} height={32} className="w-8 h-8 rounded-xl object-cover" />
                        <span className={type.brand}>{brand.name}</span>
                    </Link>
                    <Link to={PATHS.LOGIN} className={cn(type.small, 'font-medium hover:underline underline-offset-4', control.focus)}>{nav.login}</Link>
                </Container>
            </header>
            <main>
                <section className="pt-10 md:pt-14 pb-6">
                    <Container>
                        <Heading level={1} className="text-[32px] sm:text-[40px] lg:text-[46px] mb-4">{title}</Heading>
                        <Text size="lead" className="max-w-2xl mb-8">{intro}</Text>
                        <Panel>{tool}</Panel>
                    </Container>
                </section>
                <Section>
                    <div className={cn('max-w-3xl space-y-4', type.body, color.muted)}>{children}</div>
                </Section>
                <Section>
                    <div className="max-w-3xl">
                        <Heading level={2} className="mb-6">Sık sorulan sorular</Heading>
                        {faq.map((f) => (
                            <div key={f.q} className={cn('py-4 border-t', line.border)}>
                                <h3 className={cn(type.title, 'mb-1.5')}>{f.q}</h3>
                                <Text>{f.a}</Text>
                            </div>
                        ))}
                    </div>
                </Section>
                <Section>
                    <Panel tone="inverse" className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <p className={cn(type.h3, 'max-w-xl')}>{cta}</p>
                        <Button variant="inverse" href={links.play} className={cn(space.gap, 'shrink-0')}>{nav.download}</Button>
                    </Panel>
                </Section>
            </main>
            <Footer />
        </LandingShell>
    );
}
