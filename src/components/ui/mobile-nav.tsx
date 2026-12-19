import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Plus,
  Home,
  Info,
  Clock,
  Zap,
  Podcast,
  UserPlus,
  Mic,
  Video,
  Image as ImageIcon,
  Star,
  Handshake,
  Users,
  HelpCircle,
  Briefcase,
  LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { scrollToSection } from '@/lib/sectionNavigation';
import { CAREER_FAIR_REGISTRATION_URL } from '@/data/links';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

export const ALL_MOBILE_NAV_ITEMS: NavItem[] = [
  { id: 'hero', label: 'Home', href: '#hero', icon: Home },
  { id: 'about', label: 'About', href: '#about', icon: Info },
  { id: 'timeline', label: 'Timeline', href: '#timeline', icon: Clock },
  { id: 'techevent-hub', label: 'Events', href: '#process-card-process-2', icon: Zap },
  { id: 'voices-of-vision', label: 'Voices of Vision', href: '#voices-of-vision', icon: Podcast },
  { id: 'register', label: 'Join Community', href: '#register', icon: UserPlus },
  { id: 'keynote-speakers', label: 'Speakers', href: '#keynote-speakers', icon: Mic },
  { id: 'interviews', label: 'Interviews', href: '#interviews', icon: Video },
  { id: 'gallery', label: 'Gallery', href: '#gallery', icon: ImageIcon },
  { id: 'reviews', label: 'Reviews', href: '#reviews', icon: Star },
  { id: 'partners', label: 'Partners', href: '#partners', icon: Handshake },
  { id: 'team', label: 'Team', href: '#team', icon: Users },
  { id: 'faq', label: 'FAQ', href: '#faq', icon: HelpCircle },
];

export interface MobileNavProps {
  items?: NavItem[];
  className?: string;
  onCenterClick?: () => void;
}

const CIRCLE_SIZE_PX = 36;
const ROW_GAP_PX = 6;
const ROW_PITCH_PX = CIRCLE_SIZE_PX + ROW_GAP_PX;
const BASE_LEFT_PX = 16;
const TOGGLE_CENTER_X_PX = 22;

/**
 * Computes horizontal offset (in px) along a smooth circular C-arc
 * curving outward to the right around the centered toggle button.
 */
function getArcShiftPx(index: number, total: number, maxShift = 68): number {
  if (total <= 1) return maxShift;
  const normalized = (2 * index) / (total - 1) - 1; // -1 (top) .. 0 (mid) .. +1 (bottom)
  const curve = Math.sqrt(Math.max(0, 1 - normalized * normalized));
  return Math.round(curve * maxShift);
}

export function MobileNav({
  items = ALL_MOBILE_NAV_ITEMS,
  className,
  onCenterClick,
}: MobileNavProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSection, setActiveSection] = useState('#hero');
  const [isScrolled, setIsScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const isScrolledRef = useRef(false);
  const activeSectionRef = useRef('#hero');
  const isExpandedRef = useRef(false);

  useEffect(() => {
    isExpandedRef.current = isExpanded;
  }, [isExpanded]);

  // Track active section and scroll state; auto-close menu on scroll
  useEffect(() => {
    let ticking = false;
    let measureRaf: number | null = null;

    // Cache section bounding offsets to avoid repeated layout queries during scroll
    let sectionPositions: { id: string; top: number; height: number }[] = [];
    const measureSections = () => {
      measureRaf = null;
      const sectionIds = items.map((item) => item.href.replace('#', ''));
      sectionPositions = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          if (!el) return null;
          return { id, top: el.offsetTop - 180, height: el.offsetHeight };
        })
        .filter(Boolean) as { id: string; top: number; height: number }[];
    };

    const scheduleMeasure = () => {
      if (measureRaf !== null) return;
      measureRaf = window.requestAnimationFrame(() => {
        measureSections();
        handleScroll();
      });
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const nextScrolled = scrollY > 100;
          if (nextScrolled !== isScrolledRef.current) {
            isScrolledRef.current = nextScrolled;
            setIsScrolled(nextScrolled);
          }

          // Auto-close menu when scrolling only if currently open
          if (scrollY > 50 && isExpandedRef.current) {
            isExpandedRef.current = false;
            setIsExpanded(false);
          }

          let current = '#hero';
          for (const sec of sectionPositions) {
            if (scrollY >= sec.top && scrollY < sec.top + sec.height) {
              current = `#${sec.id}`;
              break;
            }
          }

          if (current !== activeSectionRef.current) {
            activeSectionRef.current = current;
            setActiveSection(current);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    scheduleMeasure();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('expo:layout-change', scheduleMeasure);

    return () => {
      if (measureRaf !== null) window.cancelAnimationFrame(measureRaf);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('expo:layout-change', scheduleMeasure);
    };
  }, [items]);

  // Click outside listener to auto-close menu
  useEffect(() => {
    const handleClickOutside = (e: Event) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(e.target as Node)
      ) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isExpanded]);

  const toggleExpand = () => {
    setIsExpanded((prev) => !prev);
    if (onCenterClick) {
      onCenterClick();
    }
  };

  const handleNavClick = (href: string) => {
    setIsExpanded(false);
    scrollToSection(href, 1.2);
  };

  const totalArcItems = items.length + 1;
  const midIndex = (totalArcItems - 1) / 2;

  const getMotionOffsets = (idx: number) => {
    const arcShift = getArcShiftPx(idx, totalArcItems);
    const circleLeftPx = BASE_LEFT_PX + arcShift;
    const circleCenterX = circleLeftPx + CIRCLE_SIZE_PX / 2;
    const originX = TOGGLE_CENTER_X_PX - circleCenterX;
    const originY = (midIndex - idx) * ROW_PITCH_PX;
    const fanDelay = shouldReduceMotion ? 0 : Math.abs(idx - midIndex) * 0.025;
    const returnDelay = shouldReduceMotion ? 0 : (midIndex - Math.abs(idx - midIndex)) * 0.016;
    return { circleLeftPx, originX, originY, fanDelay, returnDelay };
  };

  return (
    <>
      {/* Backdrop overlay when expanded on mobile */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: shouldReduceMotion ? 0 : 0.35, delay: shouldReduceMotion ? 0 : 0.2 } }}
            onClick={() => setIsExpanded(false)}
            className="fixed inset-0 z-[95] md:hidden bg-black/70 backdrop-blur-md"
          />
        )}
      </AnimatePresence>

      <div
        ref={navContainerRef}
        className={cn(
          'fixed left-0 top-1/2 -translate-y-1/2 z-[100] md:hidden pointer-events-none flex items-center',
          className
        )}
      >
        <div className="relative flex items-center">
          {/* SIDE PLUS TOGGLE BUTTON (Sits above the arc origin so icons emerge from & return under it) */}
          <motion.button
            type="button"
            onClick={toggleExpand}
            animate={{
              x: isExpanded ? 0 : isScrolled ? -22 : 0,
              scale: isExpanded ? 1 : 0.95,
            }}
            whileHover={{ x: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className={cn(
              'pointer-events-auto relative z-20 w-11 h-11 rounded-r-2xl sm:rounded-full bg-gradient-to-tr from-[#B8894F] to-[#E8C896] text-zinc-950 flex items-center justify-center shadow-[0_4px_25px_rgba(232,200,150,0.4)] border border-white/20 active:scale-90 cursor-pointer shrink-0 ml-0',
              !isExpanded && isScrolled && 'pl-4 shadow-[5px_0_20px_rgba(0,0,0,0.8)]'
            )}
            aria-label={isExpanded ? 'Collapse navigation menu' : 'Expand navigation menu'}
            aria-expanded={isExpanded}
          >
            <motion.div
              animate={{ rotate: isExpanded ? 45 : 0 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
            >
              <Plus className="w-5 h-5 stroke-[2.8]" />
            </motion.div>
          </motion.button>

          {/* CURVED CIRCLES NAVIGATION ARC (Icons split from and return back under the + toggle) */}
          <AnimatePresence>
            {isExpanded && (
              <motion.nav
                aria-label="Mobile sections navigation"
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{
                  opacity: 0,
                  transition: {
                    duration: shouldReduceMotion ? 0 : 0.1,
                    delay: shouldReduceMotion ? 0 : 0.52,
                  },
                }}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 pointer-events-none flex flex-col items-start justify-center gap-[6px] max-h-[92dvh] w-max max-w-[100vw] overflow-y-auto no-scrollbar py-3 pr-4"
              >
                {items.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.href;
                  const { circleLeftPx, originX, originY, fanDelay, returnDelay } =
                    getMotionOffsets(idx);

                  return (
                    <div
                      key={item.id}
                      style={{ marginLeft: `${circleLeftPx}px` }}
                      className="pointer-events-none shrink-0"
                    >
                      <button
                        type="button"
                        onClick={() => handleNavClick(item.href)}
                        className="pointer-events-auto group flex items-center gap-2.5 cursor-pointer active:scale-95 focus:outline-none"
                      >
                        <motion.span
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1, x: 0, y: 0, scale: 1 }
                              : { opacity: 0.25, x: originX, y: originY, scale: 0.45 }
                          }
                          animate={{
                            opacity: 1,
                            x: 0,
                            y: 0,
                            scale: 1,
                            transition: {
                              type: 'spring',
                              stiffness: 200,
                              damping: 24,
                              mass: 0.9,
                              delay: fanDelay,
                            },
                          }}
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : {
                                  opacity: 0,
                                  x: originX,
                                  y: originY,
                                  scale: 0.35,
                                  transition: {
                                    duration: 0.42,
                                    delay: returnDelay,
                                    ease: [0.4, 0, 0.2, 1],
                                  },
                                }
                          }
                          className={cn(
                            'w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors duration-300',
                            isActive
                              ? 'bg-gradient-to-tr from-[#B8894F] via-[#E8C896] to-[#F5E6C8] text-black shadow-[0_0_0_2px_#E8C896,0_0_18px_rgba(232,200,150,0.55)]'
                              : 'bg-[#141414]/95 border border-white/20 text-zinc-200 shadow-[0_8px_20px_rgba(0,0,0,0.75)] group-hover:border-[#E8C896]/60 group-hover:text-white'
                          )}
                        >
                          <Icon className="w-4 h-4 stroke-[2.2]" />
                        </motion.span>
                        <motion.span
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1, x: 0 }
                              : { opacity: 0, x: -10 }
                          }
                          animate={{
                            opacity: 1,
                            x: 0,
                            transition: {
                              duration: shouldReduceMotion ? 0 : 0.28,
                              delay: fanDelay + (shouldReduceMotion ? 0 : 0.18),
                              ease: [0.22, 1, 0.36, 1],
                            },
                          }}
                          exit={{
                            opacity: 0,
                            x: -8,
                            transition: { duration: shouldReduceMotion ? 0 : 0.18 },
                          }}
                          className={cn(
                            'px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors duration-200 border',
                            isActive
                              ? 'bg-[#E8C896]/15 border-[#E8C896]/60 text-[#F5E6C8] shadow-[0_4px_14px_rgba(232,200,150,0.2)]'
                              : 'bg-[#121212]/90 border-white/10 text-zinc-200 group-hover:border-[#E8C896]/40 group-hover:text-white'
                          )}
                        >
                          {item.label}
                        </motion.span>
                      </button>
                    </div>
                  );
                })}

                {/* Career Fair Registration CTA on the same arc */}
                {(() => {
                  const ctaIdx = totalArcItems - 1;
                  const { circleLeftPx, originX, originY, fanDelay, returnDelay } =
                    getMotionOffsets(ctaIdx);

                  return (
                    <div
                      style={{ marginLeft: `${circleLeftPx}px` }}
                      className="pointer-events-none shrink-0"
                    >
                      <a
                        href={CAREER_FAIR_REGISTRATION_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setIsExpanded(false)}
                        className="pointer-events-auto group flex items-center gap-2.5 cursor-pointer active:scale-95 focus:outline-none"
                      >
                        <motion.span
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1, x: 0, y: 0, scale: 1 }
                              : { opacity: 0.25, x: originX, y: originY, scale: 0.45 }
                          }
                          animate={{
                            opacity: 1,
                            x: 0,
                            y: 0,
                            scale: 1,
                            transition: {
                              type: 'spring',
                              stiffness: 200,
                              damping: 24,
                              mass: 0.9,
                              delay: fanDelay,
                            },
                          }}
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : {
                                  opacity: 0,
                                  x: originX,
                                  y: originY,
                                  scale: 0.35,
                                  transition: {
                                    duration: 0.42,
                                    delay: returnDelay,
                                    ease: [0.4, 0, 0.2, 1],
                                  },
                                }
                          }
                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-tr from-[#B8894F] via-[#E8C896] to-[#F5E6C8] text-black shadow-[0_0_16px_rgba(232,200,150,0.45)] border border-[#F5E6C8]/60"
                        >
                          <Briefcase className="w-4 h-4 stroke-[2.4]" />
                        </motion.span>
                        <motion.span
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1, x: 0 }
                              : { opacity: 0, x: -10 }
                          }
                          animate={{
                            opacity: 1,
                            x: 0,
                            transition: {
                              duration: shouldReduceMotion ? 0 : 0.28,
                              delay: fanDelay + (shouldReduceMotion ? 0 : 0.18),
                              ease: [0.22, 1, 0.36, 1],
                            },
                          }}
                          exit={{
                            opacity: 0,
                            x: -8,
                            transition: { duration: shouldReduceMotion ? 0 : 0.18 },
                          }}
                          className="px-3 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider whitespace-nowrap bg-gradient-to-r from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] text-black shadow-[0_6px_18px_rgba(232,200,150,0.35)]"
                        >
                          Register for Career Fair
                        </motion.span>
                      </a>
                    </div>
                  );
                })()}
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

export default MobileNav;
