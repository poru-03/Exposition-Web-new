import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import CommunityRegisterModal from '../components/CommunityRegisterModal';

export interface CommunitySectionProps {
  defaultOpen?: boolean;
  embedded?: boolean;
}

export default function CommunitySection({
  defaultOpen = false,
  embedded = false,
}: CommunitySectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(defaultOpen);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (defaultOpen) {
      setIsModalOpen(true);
    }
  }, [defaultOpen]);

  const handleClose = () => {
    setIsModalOpen(false);
    if (
      typeof window !== 'undefined' &&
      window.location.pathname.replace(/\/+$/, '') === '/techhub_register'
    ) {
      window.history.replaceState(null, '', '/#tech-hub');
    }
  };

  const innerContent = (
    <ScrollReveal
      className={
        embedded
          ? 'relative z-10 w-full flex flex-col items-center text-center'
          : 'relative z-10 max-w-3xl mx-auto flex flex-col items-center text-center'
      }
    >
      {embedded ? (
        <h3
          id="community-heading"
          className="inline-flex flex-col items-stretch text-white"
          style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
          }}
        >
          <span className="sr-only">Join the Community</span>
          <span
            aria-hidden="true"
            className="flex w-full items-center justify-between uppercase text-[#E8C896] mb-1"
            style={{
              fontSize: 'clamp(1.05rem, 1.8vw, 1.42rem)',
              lineHeight: 1.05,
            }}
          >
            {['J', 'O', 'I', 'N', ' ', 'T', 'H', 'E'].map((char, idx) =>
              char === ' ' ? (
                <span key={idx} className="w-[0.2em]" />
              ) : (
                <span key={idx}>{char}</span>
              )
            )}
          </span>
          <span
            aria-hidden="true"
            className="tracking-tight text-white"
            style={{
              fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)',
              lineHeight: 1.05,
            }}
          >
            Community
          </span>
        </h3>
      ) : (
        <>
          <span className="inline-block text-xs font-mono font-semibold uppercase tracking-[0.22em] text-[#E8C896] mb-3">
            JOIN THE COMMUNITY
          </span>
          <h2
            id="community-heading"
            className="tracking-tight text-white"
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)',
              lineHeight: 1.08,
              fontWeight: 800,
            }}
          >
            Join our <span className="hero-heading">Tech Hub</span> Community
          </h2>
        </>
      )}

      <p
        className="mt-4 sm:mt-5 text-base md:text-[17px] text-zinc-300/90 leading-relaxed mx-auto"
        style={{ fontFamily: 'var(--font-body)', maxWidth: '60ch' }}
      >
        Be part of a growing network of students and industry professionals. Get early updates on events, career fair news, tech talks and opportunities, and connect with people who share your interests. Register your event in under a minute and join our WhatsApp community.
      </p>

      <button
        ref={triggerBtnRef}
        type="button"
        onClick={() => setIsModalOpen(true)}
        className="mt-7 sm:mt-8 inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-gradient-to-r from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] text-black text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_24px_rgba(232,200,150,0.35)] hover:shadow-[0_12px_32px_rgba(232,200,150,0.5)] hover:brightness-110 hover:scale-[1.04] active:scale-95 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C896] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C]"
      >
        <span>Join Now</span>
        <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      </button>
    </ScrollReveal>
  );

  if (embedded) {
    return (
      <div
        id="register"
        aria-labelledby="community-heading"
        className="relative z-10 max-w-3xl mx-auto mt-14 sm:mt-16 pt-12 sm:pt-14 border-t border-white/10 scroll-mt-24"
      >
        {innerContent}
        <CommunityRegisterModal
          isOpen={isModalOpen}
          onClose={handleClose}
          triggerRef={triggerBtnRef}
        />
      </div>
    );
  }

  return (
    <section
      id="tech-hub"
      aria-labelledby="community-heading"
      className="relative z-10 w-full bg-[#0C0C0C] border-t border-white/5 px-[5%] py-20 sm:py-24 md:py-28 overflow-x-clip scroll-mt-24"
    >
      {/* Soft gold radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(184, 137, 79, 0.16) 0%, rgba(232, 200, 150, 0.05) 45%, transparent 72%)',
        }}
      />

      {innerContent}

      <CommunityRegisterModal
        isOpen={isModalOpen}
        onClose={handleClose}
        triggerRef={triggerBtnRef}
      />
    </section>
  );
}
