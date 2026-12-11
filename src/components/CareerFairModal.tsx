import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import {
  CAREER_FAIR_NOTICE_EVENT,
  CAREER_FAIR_REGISTRATION_URL,
} from '@/data/links';

const SESSION_STORAGE_KEY = 'expo_career_fair_popup_seen_v1';
const OPEN_DELAY_MS = 1200;

const CAREER_FAIR_FACTS = [
  { label: 'DATE', value: '11 January 2027' },
  { label: 'VENUE', value: 'University of Kelaniya' },
  { label: 'FORMAT', value: 'Walk-in Interviews' },
] as const;

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([tabindex="-1"])',
    'select:not([disabled]):not([tabindex="-1"])',
    'textarea:not([disabled]):not([tabindex="-1"])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

function hasSeenPopupInSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markPopupSeenInSession(): void {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, '1');
  } catch {
    // Ignore sessionStorage restrictions (e.g. private browsing)
  }
}

/**
 * Editorial two-panel Career Fair invitation modal shown once per session on site load.
 */
export default function CareerFairModal() {
  const [isOpen, setIsOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const closeModal = useCallback(() => {
    markPopupSeenInSession();
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';

    let timer: number | null = null;
    if (normalizedPath !== '/techhub_register' && !hasSeenPopupInSession()) {
      timer = window.setTimeout(() => {
        markPopupSeenInSession();
        setIsOpen(true);
      }, OPEN_DELAY_MS);
    }

    const handleManualOpen = () => setIsOpen(true);
    window.addEventListener(CAREER_FAIR_NOTICE_EVENT, handleManualOpen);

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener(CAREER_FAIR_NOTICE_EVENT, handleManualOpen);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        previousFocusRef.current?.focus();
        previousFocusRef.current = null;
      }
      return;
    }

    wasOpenRef.current = true;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.__lenis?.stop();

    const focusRaf = window.requestAnimationFrame(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      dialog.focus({ preventScroll: true });
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusRaf);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.__lenis?.start();
    };
  }, [isOpen, closeModal]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="presentation"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-[210] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="career-fair-popup-title"
            aria-describedby="career-fair-popup-desc"
            tabIndex={-1}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[880px] max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar rounded-[20px] border border-[rgba(201,160,99,0.3)] bg-[#141210] shadow-2xl flex flex-col sm:flex-row focus:outline-none"
          >
            {/* Subtle Top-Right Close Button */}
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close Career Fair invitation"
              className="absolute top-3.5 right-3.5 z-20 flex size-8 items-center justify-center rounded-full bg-black/35 sm:bg-transparent text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A063]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            {/* LEFT PANEL (45% on desktop, 160px top banner on mobile): Editorial Photo */}
            <div className="relative w-full h-40 sm:h-auto sm:w-[45%] shrink-0 overflow-hidden">
              <img
                src="/resources/career-fair-interviews.webp"
                alt="Undergraduates meeting corporate recruiters at the Exposition Career Fair"
                width={800}
                height={533}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallbackApplied) {
                    target.dataset.fallbackApplied = '1';
                    target.src = '/resources/career-fair-interviews.jpg';
                  }
                }}
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0d0c0a] via-black/35 to-transparent"
              />
              <p
                className="absolute bottom-3.5 left-4 sm:bottom-5 sm:left-6 text-sm sm:text-base italic text-[#E8C896] tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                style={{ fontFamily: "'Playfair Display', 'Georgia', serif" }}
              >
                Exposition Career Fair
              </p>
            </div>

            {/* RIGHT PANEL (55% on desktop): Invitation Copy, Facts, CTA */}
            <div className="w-full sm:w-[55%] bg-[#141210] p-5 sm:p-7 lg:p-10 flex flex-col justify-center text-left">
              {/* 1. Status Chip */}
              <div className="inline-flex items-center gap-2 self-start pr-8">
                <span className="relative flex size-2 shrink-0" aria-hidden="true">
                  <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-[#C9A063] opacity-75" />
                  <span className="relative inline-flex rounded-full size-2 bg-[#C9A063]" />
                </span>
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8C896]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  PRE-REGISTRATION OPEN
                </span>
              </div>

              {/* Attached Career Fair Series Title Graphic */}
              <div className="mt-3.5">
                <img
                  src="/resources/industrial-week-2026-27.png"
                  alt="Industrial Week 2026/27"
                  width={1024}
                  height={87}
                  loading="lazy"
                  decoding="async"
                  className="h-4 sm:h-[18px] w-auto object-contain object-left opacity-95"
                />
              </div>

              {/* 2. Italic Serif Headline with Balanced Pre-Registration & Single Gold Accent Word */}
              <h2
                id="career-fair-popup-title"
                className="mt-3 text-white italic font-bold tracking-tight"
                style={{
                  fontFamily: "'Playfair Display', 'Georgia', serif",
                  fontSize: 'clamp(2rem, 3vw, 2.75rem)',
                  lineHeight: 1.08,
                  textWrap: 'balance',
                }}
              >
                Career Fair{' '}
                <span className="whitespace-nowrap">
                  <span className="text-[#C9A063]">Pre-Registration</span>
                </span>
              </h2>

              {/* 3. Thin Gold Divider */}
              <div
                aria-hidden="true"
                className="mt-4 h-px w-full bg-gradient-to-r from-[#C9A063]/60 via-[#C9A063]/20 to-transparent"
              />

              {/* 4. Short Invitation Sentence */}
              <p
                id="career-fair-popup-desc"
                className="mt-4 text-sm text-zinc-300 leading-relaxed"
                style={{ fontFamily: 'var(--font-body)' }}
              >
                Register on the official portal to meet leading employers at the Exposition Career Fair.
              </p>

              {/* 5. Facts Row: DATE / VENUE / FORMAT */}
              <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-0 sm:divide-x sm:divide-white/15 border-y border-white/10 py-3.5">
                {CAREER_FAIR_FACTS.map((fact, index) => (
                  <div
                    key={fact.label}
                    className={index === 0 ? 'sm:pr-3' : index === 1 ? 'sm:px-3' : 'sm:pl-3'}
                  >
                    <dt
                      className="text-[10px] uppercase tracking-[0.18em] text-[#9A9A9A]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-xs font-semibold text-white leading-snug">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* 6. Flat Gold Primary CTA + Quiet Dismiss Action */}
              <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap sm:items-center gap-3 sm:gap-4">
                <a
                  href={CAREER_FAIR_REGISTRATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeModal}
                  className="w-full sm:w-auto shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#C9A063] hover:bg-[#d6b076] hover:-translate-y-0.5 text-[#141210] px-5 py-3 text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C896] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141210]"
                >
                  <span>Register on the portal</span>
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full sm:w-auto shrink-0 whitespace-nowrap py-2 px-2 text-xs sm:text-sm font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A063]"
                >
                  Maybe later
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
