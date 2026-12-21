import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { FaLinkedinIn, FaFacebookF, FaInstagram } from 'react-icons/fa6';
import { ShinyButton } from '../components/ui/shiny-button';
import { SocialTooltip, SocialItem } from '../components/ui/social-media';
import { useIsInView } from '../hooks/useIsInView';
import { scrollToSection } from '../lib/sectionNavigation';
import { CAREER_FAIR_REGISTRATION_URL } from '../data/links';

export interface FeaturedHighlight {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  thumbImage: string;
  fallbackImage?: string;
  width: number;
  height: number;
  targetId: string;
}

export const FEATURED_HIGHLIGHTS: FeaturedHighlight[] = [
  {
    id: 'h-1',
    title: 'Keynote Address',
    subtitle: 'Industry Leadership Summit',
    image: '/resources/hero/1 (0).webp',
    thumbImage: '/resources/hero/1 (0)-thumb.webp',
    width: 1200,
    height: 900,
    targetId: 'about',
  },
  {
    id: 'h-2',
    title: 'Award Presentation',
    subtitle: 'Recognizing Excellence',
    image: '/resources/hero/1 (1).webp',
    thumbImage: '/resources/hero/1 (1)-thumb.webp',
    fallbackImage: '/resources/hero/1 (1).jpg',
    width: 1920,
    height: 1282,
    targetId: 'process-card-process-2',
  },
  {
    id: 'h-3',
    title: 'Magazine Unveiling',
    subtitle: 'Exposition Issue Launch',
    image: '/resources/hero/1 (2)-opt.webp',
    thumbImage: '/resources/hero/1 (2)-thumb.webp',
    fallbackImage: '/resources/hero/1 (2).jpg',
    width: 1920,
    height: 1282,
    targetId: 'keynote-speakers',
  },
  {
    id: 'h-4',
    title: 'Issue 18 Launch',
    subtitle: 'Connecting Industry & Academia',
    image: '/resources/hero/1 (3)-opt.webp',
    thumbImage: '/resources/hero/1 (3)-thumb.webp',
    fallbackImage: '/resources/hero/1 (3).jpg',
    width: 1920,
    height: 1280,
    targetId: 'interviews',
  },
  {
    id: 'h-5',
    title: 'Panel Discussion',
    subtitle: 'Voices of Industry Leaders',
    image: '/resources/hero/1 (4).webp',
    thumbImage: '/resources/hero/1 (4)-thumb.webp',
    fallbackImage: '/resources/hero/1 (4).jpg',
    width: 1920,
    height: 1280,
    targetId: 'partners',
  },
];

const HERO_SOCIAL_ITEMS: SocialItem[] = [
  {
    href: 'https://www.linkedin.com/company/theexposition',
    ariaLabel: 'Exposition LinkedIn',
    tooltip: 'LinkedIn',
    color: '#c9a25f',
    icon: <FaLinkedinIn className="size-3.5 sm:size-4" />,
  },
  {
    href: 'https://www.facebook.com/Exposition.MIT',
    ariaLabel: 'Exposition Facebook',
    tooltip: 'Facebook',
    color: '#c9a25f',
    icon: <FaFacebookF className="size-3.5 sm:size-4" />,
  },
  {
    href: 'https://www.instagram.com/exposition_lk/',
    ariaLabel: 'Exposition Instagram',
    tooltip: 'Instagram',
    color: '#c9a25f',
    icon: <FaInstagram className="size-3.5 sm:size-4" />,
  },
];

export default function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const isInView = useIsInView(containerRef, { threshold: 0.05, initialInView: true });

  // Auto-cycle through highlights every 5 seconds while in viewport
  useEffect(() => {
    if (!isAutoPlaying || !isInView) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FEATURED_HIGHLIGHTS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, isInView]);

  const activeItem = FEATURED_HIGHLIGHTS[activeIndex];

  const handleScrollTo = (targetId: string) => {
    scrollToSection(targetId, 1.2);
  };

  return (
    <section
      id="hero"
      ref={containerRef}
      className="hero-section-pad relative w-full bg-[#0C0C0C] text-white flex flex-col justify-end sm:justify-between px-5 sm:px-10 md:px-14 lg:px-16 xl:px-24 pt-16 sm:pt-24 lg:pt-32 select-none overflow-x-clip"
    >
      <style>{`
        #hero {
          min-height: 100vh;
          min-height: 100svh;
        }
        .hero-section-pad {
          padding-bottom: calc(2.5rem + env(safe-area-inset-bottom));
        }
        .hero-headline-responsive {
          font-size: clamp(1.4rem, 5vw, 4.5rem);
          line-height: 1.15;
        }
        .hero-copy-responsive {
          font-size: 11px;
        }
        @media (min-width: 640px) {
          .hero-section-pad {
            padding-bottom: 3rem;
          }
          .hero-headline-responsive {
            line-height: 1.05;
          }
          .hero-copy-responsive {
            font-size: 1rem;
          }
        }
        @media (min-width: 768px) {
          .hero-copy-responsive {
            font-size: 1.125rem;
          }
        }
        @media (min-width: 1024px) {
          .hero-section-pad {
            padding-bottom: max(3.5rem, calc(3rem + env(safe-area-inset-bottom)));
          }
          .hero-headline-responsive {
            font-size: clamp(2.75rem, 5.5vw, 5rem);
            line-height: 1.05;
          }
          .hero-copy-responsive {
            font-size: clamp(0.95rem, 1.05vw, 1.125rem);
          }
        }
        .hero-arc-row {
          --shift: var(--shift-desktop, 0px);
          transform: translateX(var(--shift));
        }
        @media (min-width: 768px) and (max-width: 1023px) {
          .hero-arc-row {
            --shift: var(--shift-tablet, 0px);
          }
        }
        @media (min-width: 1024px) {
          .hero-arc-row {
            --shift: var(--shift-desktop, 0px);
          }
        }
      `}</style>
      {/* ----------------- MOBILE TOP LEFT BRAND LOGO ----------------- */}
      <div className="absolute top-5 left-5 pt-[env(safe-area-inset-top)] z-40 sm:hidden flex items-center">
        <img
          id="hero-mobile-logo"
          src="/resources/Expo_Issue_22_logo.svg"
          alt="Exposition — University of Kelaniya"
          width={1420}
          height={307}
          className="h-7 w-auto object-contain filter drop-shadow-[0_4px_18px_rgba(232,200,150,0.4)]"
        />
      </div>

      {/* ----------------- FULL-BLEED BACKGROUND SLIDESHOW WITH SMOOTH TRANSITION ----------------- */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeItem.id}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
          className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
        >
          <img
            src={activeItem.image}
            alt={activeItem.title}
            width={activeItem.width}
            height={activeItem.height}
            loading={activeIndex === 0 ? 'eager' : 'lazy'}
            fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
            decoding="async"
            onError={(e) => {
              const target = e.currentTarget;
              if (activeItem.fallbackImage && !target.dataset.fallbackApplied) {
                target.dataset.fallbackApplied = '1';
                target.src = activeItem.fallbackImage;
              }
            }}
            className="w-full h-full object-cover object-[center_28%] sm:object-[center_25%] filter brightness-[0.7] sm:brightness-[0.55] contrast-[1.08]"
          />
        </motion.div>
      </AnimatePresence>

      {/* Dark Vignette & Mobile Contrast Overlay for Watermark/Text Readability */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#0C0C0C]/65 via-[#0C0C0C]/35 to-[#0C0C0C]/85 lg:hidden pointer-events-none" />
      <div className="absolute inset-0 z-0 hidden lg:block bg-gradient-to-r from-[#0C0C0C]/90 via-[#0C0C0C]/60 to-transparent pointer-events-none" />
      <div className="absolute inset-0 z-0 hidden lg:block bg-gradient-to-t from-[#0C0C0C] via-transparent to-[#0C0C0C]/70 pointer-events-none" />

      {/* ----------------- 360-DEGREE CINEMATIC BACKGROUND EDGE FADES ----------------- */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 35%, rgba(12, 12, 12, 0.45) 75%, #0C0C0C 100%)',
        }}
      />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0C0C0C] to-transparent pointer-events-none z-10" />
      <div className="absolute inset-x-0 bottom-0 h-40 sm:h-64 md:h-80 lg:h-96 bg-gradient-to-b from-transparent via-[#0C0C0C]/70 via-[#0C0C0C]/95 to-[#0C0C0C] pointer-events-none z-10" />
      <div className="absolute inset-y-0 left-0 w-16 sm:w-40 bg-gradient-to-r from-[#0C0C0C]/80 to-transparent pointer-events-none z-10" />
      <div className="absolute inset-y-0 right-0 w-16 sm:w-40 bg-gradient-to-l from-[#0C0C0C]/80 to-transparent pointer-events-none z-10" />

      {/* ----------------- MAIN CONTENT CONTAINER ----------------- */}
      <div className="relative z-20 lg:flex-1 flex flex-col lg:flex-row gap-6 lg:gap-10 xl:gap-12 items-start lg:justify-between lg:items-center mt-auto mb-2 sm:mb-4 lg:my-auto w-full max-w-[1700px] mx-auto">

        {/* LEFT COLUMN: Logo, Headline, Paragraph & Pill CTA Buttons */}
        <div className="lg:flex-1 lg:min-w-0 flex flex-col items-start text-left max-w-2xl lg:max-w-3xl">

          {/* Logo, Label & Headline */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start gap-2.5 sm:gap-3.5 lg:gap-5"
          >
            {/* Desktop Brand Logo */}
            <div className="hidden sm:flex items-center">
              <img
                id="hero-desktop-logo"
                src="/resources/Expo_Issue_22_logo.svg"
                alt="Exposition — University of Kelaniya"
                width={1420}
                height={307}
                className="h-11 md:h-12 w-auto object-contain filter drop-shadow-[0_4px_20px_rgba(232,200,150,0.3)]"
              />
            </div>

            <span className="block text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#E8C896]">
              Exposition • University of Kelaniya
            </span>

            <h1
              className="hero-headline-responsive tracking-tight"
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 800,
              }}
            >
              <span
                className="block bg-gradient-to-b from-white via-[#F9F4EA] to-[#E6D6BC] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(255,255,255,0.12)]"
                style={{ fontWeight: 800 }}
              >
                Shaping Ideas.
              </span>
              <span
                className="block mt-0.5 sm:mt-1 bg-gradient-to-b from-[#EDE2CE] via-[#D8BC8B] to-[#9E723C] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(201,162,95,0.22)]"
                style={{ fontWeight: 800 }}
              >
                Connecting Industry.
              </span>
            </h1>
          </motion.div>

          {/* Descriptive Body Paragraph */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 sm:mt-6 lg:mt-8 block"
          >
            <p
              className="hero-copy-responsive text-zinc-300/90 font-medium leading-relaxed max-w-xl lg:max-w-[60ch]"
              style={{
                fontFamily: "var(--font-body), 'Satoshi', sans-serif",
              }}
            >
              Exposition is the premier university and industry engagement platform organized by the Department of Industrial Management, Faculty of Science, University of Kelaniya. We connect students and corporate leaders through the Voices of Vision podcast series, the Exposition Career Fair, the Industrial Forum, and our first university business magazine in Sri Lanka.
            </p>
          </motion.div>

          {/* Primary Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 sm:mt-8 lg:mt-10 flex flex-row flex-wrap lg:flex-nowrap items-center gap-2.5 sm:gap-3 w-full overflow-visible py-3 sm:py-2 pl-4 -ml-4 pr-3 -my-3 sm:-my-2"
          >
            <ShinyButton
              onClick={() => handleScrollTo(activeItem.targetId)}
              className="shrink-0 w-[165px] sm:w-auto lg:!h-11 lg:!py-0 lg:!px-5 inline-flex items-center justify-center lg:!text-xs"
            >
              {/* Mobile View: Smooth sliding text so full title is revealed without altering button dimensions */}
              <div className="sm:hidden flex items-center justify-between w-full min-w-0 gap-1.5 overflow-hidden">
                <div
                  className="flex-1 min-w-0 overflow-hidden relative"
                  style={{
                    maskImage: 'linear-gradient(to right, transparent 0%, black 6px, black calc(100% - 6px), transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 6px, black calc(100% - 6px), transparent 100%)',
                  }}
                >
                  <div
                    key={activeItem.id}
                    className="hero-btn-marquee flex w-max whitespace-nowrap items-center select-none"
                    style={{ animationPlayState: isInView ? 'running' : 'paused' }}
                  >
                    <div className="flex items-center gap-3 pr-3 shrink-0">
                      <span>Explore {activeItem.title}</span>
                      <span className="opacity-40 text-[9px]">•</span>
                    </div>
                    <div className="flex items-center gap-3 pr-3 shrink-0">
                      <span>Explore {activeItem.title}</span>
                      <span className="opacity-40 text-[9px]">•</span>
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="size-3.5 shrink-0 text-[#c9a25f]" />
              </div>

              {/* Tablet & Desktop View: Full Static Text */}
              <div className="hidden sm:flex items-center gap-2 whitespace-nowrap">
                <span>Explore {activeItem.title}</span>
                <ArrowUpRight className="size-4 shrink-0" />
              </div>
            </ShinyButton>

            <button
              onClick={() => handleScrollTo('about')}
              className="shrink-0 inline-flex items-center justify-center gap-1 sm:gap-2 rounded-full border border-white/20 hover:border-[#E8C896]/60 bg-white/10 hover:bg-white/20 backdrop-blur-md px-3.5 sm:px-5 py-2 sm:py-3 lg:py-0 lg:h-11 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white hover:text-[#F3E7C4] shadow-[0_10px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_12px_32px_rgba(184,137,79,0.25)] transition-all duration-300 hover:scale-[1.04] active:scale-95 group cursor-pointer text-center whitespace-nowrap"
            >
              <span>About Exposition</span>
            </button>

            <a
              id="register-for-career-fair"
              href={CAREER_FAIR_REGISTRATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] text-black px-4 sm:px-5 py-2 sm:py-3 lg:py-0 lg:h-11 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider shadow-[0_8px_24px_rgba(232,200,150,0.35)] hover:shadow-[0_10px_30px_rgba(232,200,150,0.5)] hover:brightness-110 hover:scale-[1.04] active:scale-95 transition-all duration-300 cursor-pointer whitespace-nowrap"
            >
              <span>Register for Career Fair</span>
              <ArrowUpRight className="size-3.5 sm:size-4 shrink-0" />
            </a>
          </motion.div>

          {/* Official Social Media Follow Icons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-3.5 sm:mt-5 lg:mt-8 flex items-center gap-3 sm:gap-3.5"
          >
            <span className="text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-[#9A9A9A]">
              Follow us on :
            </span>
            <SocialTooltip
              items={HERO_SOCIAL_ITEMS}
              className="justify-start gap-2 sm:gap-2.5"
              containerSizeClass="w-8 h-8 sm:w-8.5 sm:h-8.5 bg-black"
              borderClass="border border-[#c9a25f]/55 hover:border-transparent"
              iconColorClass="text-[#E8C896] group-hover:text-black"
              iconSizeClass="size-3.5 sm:size-4"
              tooltipPosition="bottom"
              tooltipTextColorClass="text-black font-semibold"
            />
          </motion.div>
        </div>

        {/* DESKTOP RIGHT COLUMN: Fixed C-Shaped Arc (Centered on Middle Item) + Vertically Centered Pagination Dots */}
        <div
          data-hero-timeline
          className="hidden lg:flex items-center justify-end gap-12 xl:gap-14 self-center shrink-0"
          onMouseEnter={() => setIsAutoPlaying(false)}
          onMouseLeave={() => setIsAutoPlaying(true)}
        >
          <div className="flex flex-col items-end justify-center gap-[28px] pr-[64px] lg:pr-[128px]">
            {FEATURED_HIGHLIGHTS.map((item, idx) => {
              const isActive = idx === activeIndex;
              const desktopShifts = [128, 60, 0, 60, 128];
              const tabletShifts = [64, 30, 0, 30, 64];
              const rowStyle = {
                '--shift-desktop': `${desktopShifts[idx]}px`,
                '--shift-tablet': `${tabletShifts[idx]}px`,
              } as React.CSSProperties;

              return (
                <div
                  key={item.id}
                  onClick={() => setActiveIndex(idx)}
                  style={rowStyle}
                  className={`hero-arc-row flex items-center justify-end gap-4 cursor-pointer group transition-opacity duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {/* Title & Subtitle next to circle (16px gap, right-aligned) */}
                  <div className="text-right space-y-0.5 min-w-0">
                    <h4
                      className={`text-sm font-bold italic tracking-wide whitespace-nowrap transition-colors ${
                        isActive ? 'text-white' : 'text-zinc-300 group-hover:text-white'
                      }`}
                      style={{ fontFamily: "'Playfair Display', 'Georgia', serif" }}
                    >
                      {item.title}
                    </h4>
                    <p
                      className={`text-[11px] font-light tracking-wide whitespace-nowrap transition-colors ${
                        isActive ? 'text-zinc-200' : 'text-zinc-400'
                      }`}
                    >
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Fixed-Size Circular Image Card (uniform 76px; active state via box-shadow only, no size shift) */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    className={`relative w-[76px] h-[76px] rounded-full overflow-hidden shrink-0 transition-shadow duration-300 ${
                      isActive
                        ? 'shadow-[0_0_0_2px_#E8C896,0_0_0_7px_rgba(184,137,79,0.28),0_0_28px_rgba(232,200,150,0.6)]'
                        : 'shadow-[0_0_0_1px_rgba(255,255,255,0.28),0_16px_30px_rgba(0,0,0,0.55)] group-hover:shadow-[0_0_0_1px_rgba(255,255,255,0.65),0_16px_30px_rgba(0,0,0,0.55)]'
                    }`}
                  >
                    <img
                      src={item.thumbImage}
                      alt={item.title}
                      width={160}
                      height={160}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.fallbackApplied) {
                          target.dataset.fallbackApplied = '1';
                          target.src = item.fallbackImage || item.image;
                        }
                      }}
                      className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700"
                    />
                    {!isActive && (
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors" />
                    )}
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Far Right Vertical Pagination Dots (vertically centered against list with >= 48px clear gap) */}
          <div
            aria-label="Hero slide pagination"
            className="flex flex-col items-center justify-center gap-2.5 shrink-0 z-30"
          >
            {FEATURED_HIGHLIGHTS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveIndex(i)}
                className={`rounded-full transition-all duration-300 cursor-pointer ${
                  i === activeIndex
                    ? 'w-2.5 h-6 bg-[#E8C896] shadow-[0_0_12px_rgba(232,200,150,0.8)]'
                    : 'w-2.5 h-2.5 bg-white/30 hover:bg-white/60'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
