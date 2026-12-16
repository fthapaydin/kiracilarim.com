// Landing page. Specs: docs/specs/landing-page.md (content, behaviour) and docs/specs/landing-design.md (look).
// Update the specs before changing this page. This file only orders the sections (design spec DK3).
import { usePageTitle } from '@/hooks';
import { LandingShell } from './components/primitives';
import { Contact, FaqSection, Footer, Hero, Highlights, Nav, Plans, Steps, Tools } from './components/sections';

export default function LandingPage() {
    usePageTitle('Kira ve kiracı takibi');
    return (
        <LandingShell>
            <Nav />
            <Hero />
            <Steps />
            <Highlights />
            <Tools />
            <Plans />
            <FaqSection />
            <Contact />
            <Footer />
        </LandingShell>
    );
}
