import { ArrowUpRight } from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import CommunitySection from './CommunitySection';
import { TECH_HUB_PORTAL_URL } from '../data/links';

export interface TechHubSectionProps {
  defaultOpenCommunity?: boolean;
}

export default function TechHubSection({
  defaultOpenCommunity = false,
}: TechHubSectionProps) {
  return (
    <section
      id="tech-hub"
      aria-labelledby="tech-hub-heading"
      className="relative z-10 w-full bg-[#0C0C0C] border-t border-white/5 px-[5%] py-20 sm:py-24 md:py-28 overflow-x-clip scroll-mt-24"
    >
      {/* Soft gold radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 50% 40%, rgba(184, 137, 79, 0.16) 0%, rgba(232, 200, 150, 0.05) 45%, transparent 72%)',
        }}
      />

      <ScrollReveal className="relative z-10 max-w-3xl mx-auto flex flex-col items-center text-center">
        <h2
          id="tech-hub-heading"
          className="tracking-tight text-white"
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)',
            lineHeight: 1.08,
            fontWeight: 800,
          }}
        >
          <span className="hero-heading">Tech Hub</span> by Exposition
        </h2>

        <p
          className="mt-6 text-base md:text-[17px] text-zinc-300/90 leading-relaxed mx-auto"
          style={{ fontFamily: 'var(--font-body)', maxWidth: '60ch' }}
        >
          Exposition brings university technology events and innovation opportunities across Sri Lanka into one platform.
        </p>

        <a
          href={TECH_HUB_PORTAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit Tech Hub portal (opens in a new tab)"
          className="mt-8 sm:mt-10 inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-gradient-to-r from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] text-black text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_24px_rgba(232,200,150,0.35)] hover:shadow-[0_12px_32px_rgba(232,200,150,0.5)] hover:brightness-110 hover:scale-[1.04] active:scale-95 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C896] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C]"
        >
          <span>Visit Tech Hub</span>
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </a>
      </ScrollReveal>

      <CommunitySection defaultOpen={defaultOpenCommunity} embedded />
    </section>
  );
}
