// FAQ accordion. Behaviour: docs/specs/landing-page.md D1 (at most one answer open). Look: landing-design.md §5.
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { color, control, line, type } from '../design';

export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
    const [open, setOpen] = useState<number | null>(null);

    return (
        <div className={cn('border-t', line.border)}>
            {items.map((item, i) => {
                const isOpen = open === i;
                const id = `sss-${i}`;
                return (
                    <div key={item.q} className={cn('border-b', line.border)}>
                        <h3>
                            <button
                                type="button"
                                onClick={() => setOpen((cur) => (cur === i ? null : i))}
                                aria-expanded={isOpen}
                                aria-controls={id}
                                className={cn('w-full flex items-center justify-between gap-4 py-4 text-left', control.focus)}
                            >
                                <span className={cn(type.title, isOpen ? color.accent : color.fg)}>{item.q}</span>
                                <span aria-hidden="true" className={cn('w-6 text-center shrink-0', type.h3, color.muted)}>
                                    {isOpen ? '−' : '+'}
                                </span>
                            </button>
                        </h3>
                        <div id={id} role="region" hidden={!isOpen} className={cn('pb-5 pr-8', type.body, color.muted)}>
                            {item.a}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
