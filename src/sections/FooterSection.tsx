import { useEffect, useRef, useState, forwardRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp } from 'lucide-react';
import {
  FaLinkedinIn,
  FaFacebookF,
  FaInstagram,
  FaYoutube,
} from 'react-icons/fa6';
import { cn } from '@/lib/utils';

import { SocialTooltip, SocialItem } from '@/components/ui/social-media';
import { scrollToSection } from '@/lib/sectionNavigation';
import { CAREER_FAIR_REGISTRATION_URL } from '@/data/links';

// Register ScrollTrigger safely in browser environment
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/* =========================================================================
   EXPOSITION MAGAZINE FOOTER CONFIGURATION
   ========================================================================= */

export interface FooterSectionProps {
  tagline?: string;
  addressLines?: string[];
  contactEmail?: string;
  copyrightText?: string;
  creditText?: string;
}

export interface FooterNavLink {
  name: string;
  href: string;
  isRoute?: boolean;
  isExternal?: boolean;
}

export const DEFAULT_NAV_LINKS: FooterNavLink[] = [
  { name: 'ABOUT', href: '#about' },
  { name: 'EVENTS', href: '#process-card-process-2' },
  { name: 'SPEAKERS', href: '#keynote-speakers' },
  { name: 'INTERVIEWS', href: '#interviews' },
  { name: 'GALLERY', href: '#gallery' },
  { name: 'REVIEWS', href: '#reviews' },
  { name: 'PARTNERS', href: '#partners' },
  { name: 'TEAM', href: '#team' },
  { name: 'FAQ', href: '#faq' },
  { name: 'CAREER FAIR REGISTRATION', href: CAREER_FAIR_REGISTRATION_URL, isExternal: true },
];

export const FOOTER_SOCIAL_ITEMS: SocialItem[] = [
  {
    href: 'https://www.linkedin.com/company/theexposition',
    ariaLabel: 'LinkedIn',
    tooltip: 'LinkedIn',
    color: '#0077b5',
    icon: <FaLinkedinIn className="size-4" />,
  },
  {
    href: 'https://www.facebook.com/Exposition.MIT',
    ariaLabel: 'Facebook',
    tooltip: 'Facebook',
    color: '#1877f2',
    icon: <FaFacebookF className="size-4" />,
  },
  {
    href: 'https://www.instagram.com/exposition_lk/',
    ariaLabel: 'Instagram',
    tooltip: 'Instagram',
    color: '#e4405f',
    icon: <FaInstagram className="size-4" />,
  },
  {
    href: 'https://www.youtube.com/@ExpositionMIT',
    ariaLabel: 'YouTube',
    tooltip: 'YouTube',
    color: '#ff0000',
    icon: <FaYoutube className="size-4" />,
  },
];

// -------------------------------------------------------------------------
// ZERO-DEPENDENCY GSAP 3D MAGNETIC BUTTON PRIMITIVE
// -------------------------------------------------------------------------
export type MagneticButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    as?: React.ElementType;
  };

export const MagneticButton = forwardRef<HTMLElement, MagneticButtonProps>(
  ({ className, children, as: Component = 'button', ...props }, forwardedRef) => {
    const localRef = useRef<HTMLElement>(null);

    useEffect(() => {
      if (typeof window === 'undefined') return;
      const element = localRef.current;
      if (!element) return;

      const ctx = gsap.context(() => {
        const handleMouseMove = (e: MouseEvent) => {
          const rect = element.getBoundingClientRect();
          const h = rect.width / 2;
          const w = rect.height / 2;
          const x = e.clientX - rect.left - h;
          const y = e.clientY - rect.top - w;

          gsap.to(element, {
            x: x * 0.35,
            y: y * 0.35,
            rotationX: -y * 0.12,
            rotationY: x * 0.12,
            scale: 1.04,
            ease: 'power2.out',
            duration: 0.35,
          });
        };

        const handleMouseLeave = () => {
          gsap.to(element, {
            x: 0,
            y: 0,
            rotationX: 0,
            rotationY: 0,
            scale: 1,
            ease: 'elastic.out(1, 0.35)',
            duration: 1.1,
          });
        };

        element.addEventListener('mousemove', handleMouseMove as any);
        element.addEventListener('mouseleave', handleMouseLeave);

        return () => {
          element.removeEventListener('mousemove', handleMouseMove as any);
          element.removeEventListener('mouseleave', handleMouseLeave);
        };
      }, element);

      return () => ctx.revert();
    }, []);

    return (
      <Component
        ref={(node: HTMLElement) => {
          (localRef as any).current = node;
          if (typeof forwardedRef === 'function') forwardedRef(node);
          else if (forwardedRef) (forwardedRef as any).current = node;
        }}
        className={cn('cursor-pointer inline-flex items-center justify-center', className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
MagneticButton.displayName = 'MagneticButton';

// -------------------------------------------------------------------------
// SYMPOSIUM MARQUEE TICKER ITEMS
// -------------------------------------------------------------------------
const SymposiumMarqueeTrack = () => (
  <div className="flex items-center space-x-10 px-4">
    <span>DEPARTMENT OF INDUSTRIAL MANAGEMENT</span> <span className="text-[#B8894F]">✦</span>
    <span>EXPOSITION ISSUE 22</span> <span className="text-[#E8C896]">✦</span>
    <span>VOICES OF VISION PODCAST SERIES</span> <span className="text-[#B8894F]">✦</span>
    <span>INDUSTRIAL FORUM</span> <span className="text-[#E8C896]">✦</span>
    <span>CAREER FAIR</span> <span className="text-[#B8894F]">✦</span>
    <span>1ST EVER UNIVERSITY BUSINESS MAGAZINE</span> <span className="text-[#E8C896]">✦</span>
    <span>MAGAZINE LAUNCHING CEREMONY</span> <span className="text-[#B8894F]">✦</span>
  </div>
);

export default function FooterSection({
  tagline = 'The university and industry engagement platform organized by the Department of Industrial Management, University of Kelaniya.',
  addressLines = [
    'Department of Industrial Management (MIT)',
    'Faculty of Science, University of Kelaniya',
    'Kelaniya 11600, Sri Lanka',
  ],
  contactEmail = 'exposition.mit@gmail.com',
  copyrightText = '© Exposition. All Rights Reserved 2026',
  creditText = 'Faculty of Science, University of Kelaniya',
}: FooterSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const giantTextRef = useRef<HTMLDivElement>(null);
  const [isFooterActive, setIsFooterActive] = useState(false);

  // Pause background aurora & marquee animations while above #faq (sticky footer sits behind z-20 sections)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      setIsFooterActive(true);
      return;
    }

    let observer: IntersectionObserver | null = null;
    const attach = () => {
      if (observer) observer.disconnect();
      const anchorEl = document.getElementById('faq') || footerRef.current;
      if (!anchorEl) {
        setIsFooterActive(true);
        return;
      }
      observer = new IntersectionObserver(
        ([entry]) => {
          const active =
            entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight + 300;
          setIsFooterActive(active);
        },
        { rootMargin: '300px 0px' }
      );
      observer.observe(anchorEl);
    };

    attach();
    window.addEventListener('expo:layout-change', attach);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('expo:layout-change', attach);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!footerRef.current) return;

    const ctx = gsap.context(() => {
      if (giantTextRef.current) {
        gsap.fromTo(
          giantTextRef.current,
          { y: '5vh', scale: 0.88, opacity: 0 },
          {
            y: '0vh',
            scale: 1,
            opacity: 1,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 85%',
              end: 'bottom bottom',
              scrub: 1,
            },
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative w-full bg-black text-[#9A9A9A] overflow-hidden select-none"
    >
      {/* Ambient Breathing Gold Aurora Glow & Background Tech Grid */}
      <div
        className="footer-aurora absolute left-1/2 top-1/2 h-[50vh] w-[75vw] -translate-x-1/2 -translate-y-1/2 animate-footer-breathe rounded-[50%] blur-[90px] pointer-events-none z-0"
        style={{ animationPlayState: isFooterActive ? 'running' : 'paused' }}
      />
      <div className="footer-bg-grid absolute inset-0 z-0 pointer-events-none" />

      {/* Giant Parallax Background Outlined Text */}
      <div
        ref={giantTextRef}
        className="footer-giant-bg-text absolute -bottom-[1vh] left-1/2 -translate-x-1/2 w-screen text-center whitespace-nowrap z-0 pointer-events-none select-none"
      >
        EXPOSITION
      </div>

      {/* ================= 1. STRAIGHT MARQUEE STRIP ================= */}
      <div className="relative z-10 w-full overflow-hidden border-y border-[#B8894F]/20 bg-[#0C0C0C]/80 backdrop-blur-md py-2.5 shadow-xl">
        <div
          className="flex w-max animate-footer-scroll-marquee text-[0.68rem] md:text-xs font-mono font-bold tracking-[0.25em] text-[#B8894F] uppercase"
          style={{ animationPlayState: isFooterActive ? 'running' : 'paused' }}
        >
          <SymposiumMarqueeTrack />
          <SymposiumMarqueeTrack />
        </div>
      </div>

      {/* ================= 2. TOP HEADER SECTION (PARTNERSHIP CTA) ================= */}
      <div className="relative z-10 w-full border-b border-neutral-800/80">
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto max-w-7xl px-[5%] py-4 sm:py-5 flex items-center justify-center"
        >
          <MagneticButton
            as="a"
            href="#partners"
            onClick={(e: React.MouseEvent<HTMLElement>) => {
              e.preventDefault();
              scrollToSection('#partners', 1.2);
            }}
            className="btn-metallic-gold-shine group gap-3.5 sm:gap-4 rounded-full px-8 sm:px-12 py-4 sm:py-4.5 text-sm sm:text-base md:text-lg font-bold tracking-wide transition-all shadow-[0_0_28px_rgba(184,137,79,0.38)] hover:shadow-[0_0_40px_rgba(184,137,79,0.6)] shrink-0"
          >
            <span>Explore Partnership Opportunities</span>
            <img
              src="/handshake.webp"
              alt=""
              aria-hidden="true"
              width={96}
              height={96}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fallbackApplied) {
                  target.dataset.fallbackApplied = '1';
                  target.src = '/handshake.png';
                }
              }}
              className="size-6 sm:size-7 md:size-8 object-contain transition-transform duration-200 group-hover:scale-115 select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
              draggable={false}
            />
          </MagneticButton>
        </motion.div>
      </div>

      {/* ================= 3. MAIN FOOTER CONTENT ================= */}
      <div className="relative z-10 mx-auto max-w-7xl px-[5%] pt-6 sm:pt-8 pb-5 space-y-6 sm:space-y-7">
        {/* 2-Column Responsive Layout: Brand on Left, Contact on Right */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start justify-between">
          {/* LEFT COLUMN: Brand Logo & Tagline */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4 flex flex-col items-start text-left will-change-transform"
          >
            <div className="flex items-center justify-start">
              <img
                src="/ExpoLogo.webp"
                alt="Exposition — University-Industry Engagement Platform, University of Kelaniya"
                width={359}
                height={81}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallbackApplied) {
                    target.dataset.fallbackApplied = '1';
                    target.src = '/ExpoLogo.png';
                  }
                }}
                className="h-auto w-[220px] sm:w-[280px] md:w-[320px] lg:w-[350px] select-none drop-shadow-[0_0_25px_rgba(184,137,79,0.25)]"
                draggable={false}
              />
            </div>

            {/* Subtitle / Tagline below logo */}
            <p className="text-sm sm:text-base text-[#9A9A9A] font-light max-w-md leading-relaxed text-left">
              {tagline}
            </p>
          </motion.div>

          {/* RIGHT COLUMN: Contact Us & Social Icons (Increased text size) */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-3.5 md:flex md:flex-col md:items-end md:text-right"
          >
            <h3 className="text-xs sm:text-sm font-mono uppercase tracking-[0.25em] text-[#E8C896] font-bold">
              CONTACT US
            </h3>
            <div className="text-sm sm:text-base text-[#9A9A9A] space-y-1 font-light leading-relaxed md:text-right">
              {addressLines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
            <p className="pt-0.5">
              <a
                href={`mailto:${contactEmail}`}
                className="text-sm sm:text-base text-white hover:text-[#E8C896] font-medium transition-colors"
              >
                {contactEmail}
              </a>
            </p>

            {/* Social Media Links with Brand Hover Fill & Tooltips */}
            <div className="pt-1.5 flex md:justify-end">
              <SocialTooltip items={FOOTER_SOCIAL_ITEMS} className="justify-start md:justify-end gap-2.5" />
            </div>
          </motion.div>
        </div>

        {/* ================= 4. NAVIGATION LINKS BAR ================= */}
        {/* DESKTOP VIEW: 1 Single Horizontal Row */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="hidden md:flex flex-wrap lg:flex-nowrap border-y border-neutral-800/90 py-3 justify-between items-center gap-y-2 text-xs font-mono tracking-widest text-[#9A9A9A]"
        >
          {DEFAULT_NAV_LINKS.map((link) =>
            link.isExternal ? (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E8C896] font-bold hover:text-white transition-colors whitespace-nowrap px-1 cursor-pointer uppercase tracking-widest"
              >
                {link.name}
              </a>
            ) : (
              <a
                key={link.name}
                href={link.href}
                onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                  e.preventDefault();
                  if (link.isRoute) {
                    window.history.pushState({}, '', link.href);
                    window.dispatchEvent(new Event('popstate'));
                  } else {
                    scrollToSection(link.href, 1.2);
                  }
                }}
                className="hover:text-[#E8C896] transition-colors whitespace-nowrap px-1"
              >
                {link.name}
              </a>
            )
          )}
        </motion.div>

        {/* MOBILE VIEW: 2-Column Grid */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="grid md:hidden grid-cols-2 gap-y-3 gap-x-6 border-y border-neutral-800/90 py-4 text-xs font-mono tracking-widest text-[#9A9A9A]"
        >
          <div className="space-y-2.5">
            <a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('#about'); }} className="block hover:text-[#E8C896] transition-colors">
              ABOUT
            </a>
            <a href="#process-card-process-2" onClick={(e) => { e.preventDefault(); scrollToSection('#process-card-process-2'); }} className="block hover:text-[#E8C896] transition-colors">
              EVENTS
            </a>
            <a href="#interviews" onClick={(e) => { e.preventDefault(); scrollToSection('#interviews'); }} className="block hover:text-[#E8C896] transition-colors">
              INTERVIEWS
            </a>
            <a href="#partners" onClick={(e) => { e.preventDefault(); scrollToSection('#partners'); }} className="block hover:text-[#E8C896] transition-colors">
              PARTNERS
            </a>
            <a href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection('#faq'); }} className="block hover:text-[#E8C896] transition-colors">
              FAQ
            </a>
          </div>
          <div className="space-y-2.5">
            <a href="#keynote-speakers" onClick={(e) => { e.preventDefault(); scrollToSection('#keynote-speakers'); }} className="block hover:text-[#E8C896] transition-colors">
              SPEAKERS
            </a>
            <a href="#gallery" onClick={(e) => { e.preventDefault(); scrollToSection('#gallery'); }} className="block hover:text-[#E8C896] transition-colors">
              GALLERY
            </a>
            <a href="#reviews" onClick={(e) => { e.preventDefault(); scrollToSection('#reviews'); }} className="block hover:text-[#E8C896] transition-colors">
              REVIEWS
            </a>
            <a href="#team" onClick={(e) => { e.preventDefault(); scrollToSection('#team'); }} className="block hover:text-[#E8C896] transition-colors">
              TEAM
            </a>
            <a
              href={CAREER_FAIR_REGISTRATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-left text-[#E8C896] font-bold hover:text-white transition-colors cursor-pointer uppercase tracking-widest"
            >
              CAREER FAIR REGISTRATION
            </a>
          </div>
        </motion.div>

        {/* ================= 5. BASELINE COPYRIGHT ROW & BACK-TO-TOP ================= */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[0.72rem] text-[#9A9A9A] font-light pt-0.5"
        >
          <p>{copyrightText}</p>

          <div className="flex items-center gap-3">
            <p className="text-[#9A9A9A] font-mono text-[0.7rem]">{creditText}</p>
            <span className="text-neutral-700 hidden sm:inline">•</span>

            {/* Magnetic Back-to-Top Button */}
            <MagneticButton
              as="button"
              onClick={scrollToTop}
              title="Back to top"
              aria-label="Back to top"
              className="size-8 rounded-full footer-glass-pill text-[#9A9A9A] hover:text-[#E8C896] group ml-1"
            >
              <ArrowUp className="size-3.5 transform group-hover:-translate-y-0.5 transition-transform duration-300" />
            </MagneticButton>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}

