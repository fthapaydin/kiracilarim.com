// Page sections. Order and content: docs/specs/landing-page.md §3. Look: landing-design.md.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { PATHS } from '@/routes/paths';
import { useTheme } from '@/components/ThemeProvider';
import { subscriptionService } from '@/features/subscription/service';
import { color, control, line, radius, space, surface, type } from '../design';
import * as c from '../content';
import { Button, Card, CardTitle, Container, Heading, NumberLabel, Panel, PointList, Section, SectionHeader, StepList, Text, TextLink } from './primitives';
import { FeatureMock, PhoneMockup } from './mockups';
import { Faq } from './Faq';

// ─── Plans data (spec D2) ─────────────────────────────────────────────────────
export function usePlans() {
    const query = useQuery({
        queryKey: ['subscription-plans-public'],
        queryFn: () => subscriptionService.getPlans(),
        retry: 1,
    });
    const plans = query.data ?? [];
    // Prices come from the API, so the prerendered HTML leaves the section out.
    const visible = typeof window !== 'undefined' && !query.isError && (query.isLoading || plans.length > 0);
    return { plans, isLoading: query.isLoading, visible };
}

function ThemeToggle({ className }: { className?: string }) {
    const { theme, toggleTheme } = useTheme();
    return (
        <button type="button" onClick={toggleTheme} className={cn(type.small, color.muted, 'hover:underline underline-offset-4', control.focus, className)}>
            {theme === 'dark' ? c.nav.themeToLight : c.nav.themeToDark}
        </button>
    );
}

// ─── 1. Menu ──────────────────────────────────────────────────────────────────
export function Nav() {
    const { visible: showPlans } = usePlans();
    const sections = c.nav.sections.filter((s) => s.id !== 'paketler' || showPlans);
    return (
        <nav className={cn('fixed top-0 inset-x-0 z-50 border-b', surface.nav, line.border)}>
            <Container className="h-16 flex items-center justify-between gap-3">
                <a href="#top" className={cn('flex items-center gap-2.5 shrink-0', control.focus)}>
                    <img src={c.brand.logo} alt="" className="w-8 h-8 rounded-xl object-cover" />
                    <span className={type.brand}>{c.brand.name}</span>
                </a>
                <div className="hidden lg:flex items-center gap-7">
                    {sections.map((s) => (
                        <a key={s.id} href={`#${s.id}`} className={cn(type.small, color.muted, 'hover:underline underline-offset-4', control.focus)}>{s.label}</a>
                    ))}
                </div>
                <div className="flex items-center gap-3 sm:gap-5">
                    <ThemeToggle className="hidden sm:inline" />
                    <Link to={PATHS.LOGIN} className={cn(type.small, 'font-medium', color.fg, 'hover:underline underline-offset-4', control.focus)}>{c.nav.login}</Link>
                    <a
                        href={c.links.play}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-button="nav"
                        className={cn('inline-flex items-center h-9 px-3.5 sm:px-4', radius.control, surface.brand, color.onBrand, type.small, 'font-medium hover:brightness-110', control.focus)}
                    >
                        {c.nav.download}
                    </a>
                </div>
            </Container>
        </nav>
    );
}

// ─── 2. Hero ──────────────────────────────────────────────────────────────────
export function Hero() {
    return (
        <section id="top" data-section="top" className={cn(space.heroTop, space.heroBottom, surface.page)}>
            <Container className="grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-10 items-center">
                <div className="text-center lg:text-left">
                    <Text size="small" tone="accent" className="font-medium mb-4">{c.hero.kicker}</Text>
                    <Heading level={1} className="mb-6">{c.hero.title}</Heading>
                    <Text size="lead" className="max-w-xl mx-auto lg:mx-0 mb-8">{c.hero.text}</Text>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 mb-5 max-w-sm sm:max-w-none mx-auto lg:mx-0">
                        <Button href={c.links.play}>{c.hero.primary}</Button>
                        <Button variant="secondary" to={PATHS.LOGIN}>{c.hero.secondary}</Button>
                    </div>
                    <Text size="small">{c.hero.note}</Text>
                </div>
                <Panel className="py-10">
                    <PhoneMockup />
                    <Text size="small" className="mt-5 text-center">{c.hero.sampleNote}</Text>
                </Panel>
            </Container>
        </section>
    );
}

// ─── 3. Steps ─────────────────────────────────────────────────────────────────
export function Steps() {
    return (
        <Section id="baslarken">
            <div className="grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16">
                <div>
                    <Heading level={2} className="mb-4">{c.steps.title}</Heading>
                    <Text className="mb-6">{c.steps.intro}</Text>
                    <Button href={c.links.play}>{c.steps.cta}</Button>
                </div>
                <StepList items={c.steps.items} />
            </div>
        </Section>
    );
}

// ─── 4. Highlights ────────────────────────────────────────────────────────────
export function Highlights() {
    return (
        <Section id="ozellikler">
            <SectionHeader title={c.highlights.title} intro={c.highlights.intro} />
            <div className={space.stack}>
                {c.highlights.items.map((h, i) => (
                    <div key={h.label} className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                        <div className={cn(i % 2 === 1 && 'lg:order-2')}>
                            <NumberLabel n={i + 1} text={h.label} />
                            <Heading level={3} className="mb-4">{h.title}</Heading>
                            <Text className="mb-6">{h.text}</Text>
                            <PointList items={h.points} />
                        </div>
                        <Panel className={cn(i % 2 === 1 && 'lg:order-1')}>
                            <FeatureMock kind={h.mock} />
                        </Panel>
                    </div>
                ))}
            </div>
        </Section>
    );
}

// ─── 5. Other tools ───────────────────────────────────────────────────────────
export function Tools() {
    return (
        <Section tone="soft">
            <SectionHeader title={c.tools.title} />
            <div className={cn('grid sm:grid-cols-2 lg:grid-cols-3', space.gap)}>
                {c.tools.items.map((t) => (
                    <Card key={t.title} accent>
                        <CardTitle>{t.title}</CardTitle>
                        <Text>{t.text}</Text>
                    </Card>
                ))}
                <div className={cn(radius.card, space.cardPad, surface.inverse, color.onInverse, 'flex flex-col justify-between gap-6')}>
                    <p className={type.title}>{c.tools.closing.text}</p>
                    <Button variant="inverse" href={c.links.play} className="self-start">{c.tools.closing.cta}</Button>
                </div>
            </div>
        </Section>
    );
}

// ─── 6. Plans (from API) ──────────────────────────────────────────────────────
export function Plans() {
    const { plans, isLoading, visible } = usePlans();
    const [cycle, setCycle] = useState<'month' | 'year'>('year');
    const cycles = useMemo(() => (['month', 'year'] as const).filter((x) => plans.some((p) => p.duration_unit === x)), [plans]);
    const active = cycles.includes(cycle) ? cycle : cycles[0];
    // The full plan (no tenant limit) comes first, as in the app.
    const isLimited = (p: (typeof plans)[number]) => Number(p.max_tenants) > 0;
    const shown = plans.filter((p) => p.duration_unit === active).sort((a, b) => Number(isLimited(a)) - Number(isLimited(b)));

    if (!visible) return null;

    return (
        <Section id="paketler">
            <SectionHeader title={c.plans.title} intro={c.plans.intro} />
            {cycles.length > 1 && (
                <div className={cn('inline-flex p-1 gap-1 mb-8 border', radius.control, line.border)}>
                    {cycles.map((x) => (
                        <button
                            key={x}
                            type="button"
                            onClick={() => setCycle(x)}
                            aria-pressed={active === x}
                            className={cn('px-5 h-9 rounded-lg font-medium', type.small, control.focus, active === x ? cn(surface.brand, color.onBrand) : color.muted)}
                        >
                            {x === 'month' ? c.plans.month : c.plans.year}
                        </button>
                    ))}
                </div>
            )}
            {isLoading ? (
                <Text>{c.plans.loading}</Text>
            ) : (
                <div className={cn('grid', space.gap, shown.length > 1 && 'md:grid-cols-2', shown.length > 2 && 'lg:grid-cols-3')}>
                    {shown.map((plan) => {
                        const price = typeof plan.price === 'string' ? parseFloat(plan.price) : plan.price;
                        const priceText = price.toLocaleString('tr-TR', { minimumFractionDigits: price % 1 ? 2 : 0, maximumFractionDigits: 2 });
                        const rows = [
                            { label: Number(plan.max_tenants) <= 0 ? c.plans.unlimitedTenants : c.plans.tenants(plan.max_tenants), on: true },
                            { label: Number(plan.max_properties) <= 0 ? c.plans.unlimitedProperties : c.plans.properties(plan.max_properties), on: true },
                            { label: Number(plan.max_files) <= 0 ? c.plans.unlimitedFiles : c.plans.files(plan.max_files), on: true },
                            { label: Number(plan.max_dues_flats) <= 0 ? c.plans.unlimitedDues : c.plans.dues(plan.max_dues_flats), on: true },
                            { label: c.plans.reports, on: plan.can_generate_reports },
                            { label: c.plans.notifications, on: plan.can_receive_notifications },
                            { label: c.plans.noAds, on: !plan.show_ads },
                        ];
                        return (
                            <Card key={plan.id} className="flex flex-col">
                                <CardTitle>{plan.name}</CardTitle>
                                <p className={cn(type.h2, 'mt-2 mb-5')}>
                                    {priceText} ₺ <span className={cn(type.small, color.muted)}>/ {plan.duration_unit === 'month' ? c.plans.perMonth : c.plans.perYear}</span>
                                </p>
                                <ul className="space-y-2 flex-1 mb-6">
                                    {rows.map((r) => (
                                        <li key={r.label} className={cn('pl-3 border-l-2', type.body, r.on ? cn(line.accent, color.fg) : cn('border-transparent line-through', color.muted))}>
                                            {r.label}
                                        </li>
                                    ))}
                                </ul>
                                <Button variant="secondary" href={c.links.play}>{c.plans.cta}</Button>
                            </Card>
                        );
                    })}
                </div>
            )}
        </Section>
    );
}

// ─── 7. FAQ ───────────────────────────────────────────────────────────────────
export function FaqSection() {
    return (
        <Section id="sss">
            <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
                <div>
                    <Heading level={2} className="mb-4">{c.faq.title}</Heading>
                    <Text>
                        {c.faq.introBefore}
                        <TextLink href={`mailto:${c.links.email}`}>{c.faq.introLink}</TextLink>
                        {c.faq.introMiddle}
                        <TextLink href={c.links.privacy} external>{c.faq.privacyLink}</TextLink>
                        {c.faq.introAfter}
                    </Text>
                </div>
                <Faq items={c.faq.items} />
            </div>
        </Section>
    );
}

// ─── 8. Contact ───────────────────────────────────────────────────────────────
export function Contact() {
    return (
        <Section id="iletisim">
            <Panel tone="inverse" className="grid md:grid-cols-[1.2fr_0.8fr] gap-8 md:gap-12 items-end">
                <div>
                    <Heading level={2} className="mb-4">{c.contact.title}</Heading>
                    <p className={cn(type.body, color.onInverseMuted, 'mb-6 max-w-lg')}>{c.contact.text}</p>
                    <a href={`mailto:${c.links.email}`} className={cn(type.h3, color.onInverseAccent, 'hover:underline underline-offset-4 break-all', control.focus)}>
                        {c.links.email}
                    </a>
                </div>
                <div className="md:text-right">
                    <p className={cn(type.body, color.onInverseMuted, 'mb-4')}>{c.contact.downloadNote}</p>
                    <Button variant="inverse" href={c.links.play}>{c.contact.download}</Button>
                </div>
            </Panel>
        </Section>
    );
}

// ─── 9. Footer ────────────────────────────────────────────────────────────────
export function Footer() {
    const link = cn(type.small, color.muted, 'hover:underline underline-offset-4', control.focus);
    return (
        <footer className={cn('border-t py-8', line.border, surface.page)}>
            <Container className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
                <div className="flex items-center gap-2.5">
                    <img src={c.brand.logo} alt="" className="w-6 h-6 rounded-md object-cover" />
                    <span className={cn(type.small, 'font-medium')}>{c.brand.name}</span>
                    <span className={cn(type.small, color.muted)}>© {new Date().getFullYear()} {c.brand.owner}</span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                    <a href={c.links.play} target="_blank" rel="noopener noreferrer" className={link}>{c.footer.play}</a>
                    <Link to={PATHS.LOGIN} className={link}>{c.footer.panel}</Link>
                    <Link to={PATHS.RENT_INCREASE} className={link}>{c.footer.rentIncrease}</Link>
                    <Link to={PATHS.RECEIPT} className={link}>{c.footer.receipt}</Link>
                    <a href={`mailto:${c.links.email}`} className={link}>{c.footer.contact}</a>
                    <a href={c.links.privacy} target="_blank" rel="noopener noreferrer" className={link}>{c.footer.privacy}</a>
                    <ThemeToggle className="sm:hidden" />
                </div>
            </Container>
        </footer>
    );
}
