// Building blocks of the landing page. Spec: docs/specs/landing-design.md §5
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { color, control, line, radius, space, surface, type } from '../design';

type Tone = 'page' | 'soft';

const toneSurface: Record<Tone, string> = {
    page: surface.page,
    soft: surface.soft,
};

export function LandingShell({ children }: { children: React.ReactNode }) {
    return <div className={cn('min-h-screen font-sans antialiased overflow-x-hidden', surface.page, color.fg)}>{children}</div>;
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={cn(space.container, className)}>{children}</div>;
}

export function Section({ id, tone = 'page', children }: { id?: string; tone?: Tone; children: React.ReactNode }) {
    return (
        <section id={id} data-section={id ?? 'section'} className={cn(space.section, toneSurface[tone], 'scroll-mt-16')}>
            <Container>{children}</Container>
        </section>
    );
}

export function Heading({ level, children, className }: { level: 1 | 2 | 3; children: React.ReactNode; className?: string }) {
    const Tag = (`h${level}` as 'h1' | 'h2' | 'h3');
    const size = level === 1 ? type.display : level === 2 ? type.h2 : type.h3;
    return <Tag className={cn(size, className)}>{children}</Tag>;
}

export function Text({ size = 'body', tone = 'muted', children, className }: {
    size?: 'lead' | 'body' | 'small'; tone?: 'fg' | 'muted' | 'accent' | 'inherit'; children: React.ReactNode; className?: string;
}) {
    const toneClass = tone === 'inherit' ? '' : color[tone];
    return <p className={cn(type[size], toneClass, className)}>{children}</p>;
}

export function SectionHeader({ title, intro }: { title: string; intro?: string }) {
    return (
        <div className={space.sectionHeader}>
            <Heading level={2} className={intro ? 'mb-4' : undefined}>{title}</Heading>
            {intro && <Text>{intro}</Text>}
        </div>
    );
}

// Spec §5 StepList: one soft panel, numbered circles joined by a line on wide screens.
export function StepList({ items }: { items: readonly { title: string; text: string }[] }) {
    return (
        <ol className={cn('grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8', radius.panel, surface.soft, 'p-6 md:p-8')}>
            {items.map((s, i) => (
                <li key={s.title} data-step>
                    <div className="flex items-center gap-3 mb-4">
                        <span data-step-number className={cn('w-9 h-9 shrink-0 rounded-full flex items-center justify-center', surface.brand, color.onBrand, type.step)}>
                            {i + 1}
                        </span>
                        {i < items.length - 1 && <span aria-hidden="true" className={cn('hidden lg:block h-px flex-1 border-t', line.border)} />}
                    </div>
                    <h3 className={cn(type.title, 'mb-1.5')}>{s.title}</h3>
                    <p className={cn(type.body, color.muted)}>{s.text}</p>
                </li>
            ))}
        </ol>
    );
}

type ButtonVariant = 'primary' | 'secondary' | 'inverse';

const buttonVariant: Record<ButtonVariant, string> = {
    primary: cn(surface.brand, color.onBrand, 'hover:brightness-110'),
    secondary: cn('border', line.border, color.fg, 'hover:bg-app-surface-light dark:hover:bg-app-dark-variant'),
    inverse: cn('bg-white text-app-surface-onLight hover:bg-app-surface-light'),
};

export function Button({ variant = 'primary', href, to, children, className }: {
    variant?: ButtonVariant; href?: string; to?: string; children: React.ReactNode; className?: string;
}) {
    const cls = cn(
        'inline-flex items-center justify-center transition-colors',
        control.height, control.focus, radius.control, type.body, 'font-medium', buttonVariant[variant], className
    );
    if (to) return <Link to={to} className={cls} data-button={variant}>{children}</Link>;
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls} data-button={variant}>
            {children}
        </a>
    );
}

export function TextLink({ href, to, children, external }: { href?: string; to?: string; children: React.ReactNode; external?: boolean }) {
    const cls = cn(color.accent, 'underline-offset-4 hover:underline', control.focus);
    if (to) return <Link to={to} className={cls}>{children}</Link>;
    return external
        ? <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
        : <a href={href} className={cls}>{children}</a>;
}

export function Card({ accent, children, className }: { accent?: boolean; children: React.ReactNode; className?: string }) {
    return (
        <div className={cn(surface.raised, 'border', line.border, radius.card, space.cardPad, accent && cn('border-t-4', line.brand), className)}>
            {children}
        </div>
    );
}

export function CardTitle({ children }: { children: React.ReactNode }) {
    return <h3 className={cn(type.title, 'mb-2')}>{children}</h3>;
}

export function NumberLabel({ n, text }: { n: number; text: string }) {
    return <p className={cn(type.label, color.accent, 'mb-3')}>{String(n).padStart(2, '0')} · {text}</p>;
}

export function PointList({ items }: { items: string[] }) {
    return (
        <ul className="space-y-2.5">
            {items.map((item) => (
                <li key={item} className={cn('pl-4 border-l-2', line.accent, type.body, color.fg)}>{item}</li>
            ))}
        </ul>
    );
}

export function Panel({ tone = 'soft', children, className }: { tone?: 'soft' | 'inverse'; children: React.ReactNode; className?: string }) {
    return (
        <div className={cn(radius.panel, tone === 'soft' ? cn(surface.soft, space.panelPad) : cn(surface.inverse, color.onInverse, space.inversePad), className)}>
            {children}
        </div>
    );
}
