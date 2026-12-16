// Design tokens for the landing page. Spec: docs/specs/landing-design.md
// Every colour, type size, spacing and radius used by the landing components comes from here.

export const color = {
    fg: 'text-app-surface-onLight dark:text-app-surface-onDark',
    muted: 'text-app-light-muted dark:text-app-dark-muted',
    accent: 'text-app-primary-ink dark:text-app-primary',
    onBrand: 'text-white',
    // white/80 on brand-ink measured 4.3:1; white/90 keeps it above 4.5:1 (design spec DK6).
    onBrandMuted: 'text-white/90',
    onInverse: 'text-white',
    onInverseMuted: 'text-white/75',
    onInverseAccent: 'text-app-primary-muted',
} as const;

export const surface = {
    page: 'bg-white dark:bg-app-surface-dark',
    soft: 'bg-app-surface-light dark:bg-app-dark-variant',
    raised: 'bg-white dark:bg-app-dark-variant',
    inverse: 'bg-app-surface-dark dark:bg-app-dark-elevated',
    brand: 'bg-app-primary-ink',
    nav: 'bg-white/90 dark:bg-app-surface-dark/90 backdrop-blur',
} as const;

export const line = {
    border: 'border-app-light-border dark:border-app-dark-border',
    accent: 'border-app-primary-ink dark:border-app-primary',
    brand: 'border-app-primary-ink',
    onBrand: 'border-white/30',
} as const;

export const type = {
    display: 'text-[36px] sm:text-[48px] lg:text-[56px] leading-[1.08] tracking-tight font-medium',
    h2: 'text-[28px] md:text-[38px] leading-[1.2] tracking-tight font-medium',
    h3: 'text-[22px] md:text-[28px] leading-[1.2] tracking-tight font-medium',
    title: 'text-[17px] leading-[1.4] font-medium',
    lead: 'text-[17px] md:text-[19px] leading-[1.65]',
    body: 'text-[15.5px] leading-[1.65]',
    small: 'text-[13.5px] leading-[1.5]',
    label: 'text-[13px] leading-[1.4] font-medium',
    numeral: 'text-[44px] leading-none font-medium',
    brand: 'text-[17px] leading-none font-medium',
} as const;

export const space = {
    container: 'max-w-6xl mx-auto px-4 sm:px-6',
    section: 'py-16 md:py-24',
    heroTop: 'pt-28 md:pt-36',
    sectionHeader: 'max-w-2xl mb-10 md:mb-12',
    gap: 'gap-4 md:gap-5',
    stack: 'space-y-16 md:space-y-24',
    cardPad: 'p-6',
    panelPad: 'p-4 sm:p-8',
    inversePad: 'p-8 md:p-12',
} as const;

export const radius = {
    control: 'rounded-xl',
    card: 'rounded-2xl',
    panel: 'rounded-3xl',
} as const;

export const control = {
    height: 'h-12 px-6',
    focus: 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary',
} as const;
