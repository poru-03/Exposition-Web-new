import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
import { handleCareerFairRegisterClick } from '@/data/links';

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

export function MobileNav({
  items = ALL_MOBILE_NAV_ITEMS,
  className,
  onCenterClick,
}: MobileNavProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSection, setActiveSection] = useState('#hero');
  const [isScrolled, setIsScrolled] = useState(false);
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

  return (
    <>
      {/* Backdrop overlay when expanded on mobile */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsExpanded(false)}
            className="fixed inset-0 z-[95] md:hidden bg-black/40 backdrop-blur-sm"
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
        <div className="relative pointer-events-auto flex items-center">
          {/* SIDE PLUS TOGGLE BUTTON (Tucks to left edge showing half circle when scrolled down) */}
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
              'relative z-20 w-11 h-11 rounded-r-2xl sm:rounded-full bg-gradient-to-tr from-[#B8894F] to-[#E8C896] text-zinc-950 flex items-center justify-center shadow-[0_4px_25px_rgba(232,200,150,0.4)] border border-white/20 active:scale-90 cursor-pointer shrink-0 ml-0',
              !isExpanded && isScrolled && 'pl-4 shadow-[5px_0_20px_rgba(0,0,0,0.8)]'
            )}
            aria-label={isExpanded ? 'Collapse navigation menu' : 'Expand navigation menu'}
            aria-expanded={isExpanded}
          >
            <motion.div
              animate={{ rotate: isExpanded ? 45 : 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <Plus className="w-5 h-5 stroke-[2.8]" />
            </motion.div>
          </motion.button>

          {/* EXPANDABLE VERTICAL SECTION LIST WITH ICONS & NAMES BELOW */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, x: -40, scale: 0.9 }}
                animate={{ opacity: 1, x: 8, scale: 1 }}
                exit={{ opacity: 0, x: -40, scale: 0.9 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center gap-1.5 py-3 px-1.5 rounded-2xl bg-[#101010]/95 backdrop-blur-2xl border border-white/15 shadow-[0_15px_45px_rgba(0,0,0,0.95)] max-h-[82vh] overflow-y-auto no-scrollbar ml-1"
              >
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.href;

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.href)}
                      className={cn(
                        'flex flex-col items-center justify-center p-1.5 rounded-xl transition-all duration-300 w-12 cursor-pointer active:scale-95 shrink-0',
                        isActive
                          ? 'bg-gradient-to-b from-[#F5E6C8] to-[#c9a25f] text-black font-black shadow-[0_0_15px_rgba(232,200,150,0.5)] scale-105'
                          : 'text-zinc-400 hover:text-white hover:bg-white/10'
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 stroke-[2.2] shrink-0" />
                      <span className="text-[7.5px] font-bold uppercase tracking-tighter leading-none mt-1 truncate max-w-full text-center">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(false);
                    handleCareerFairRegisterClick();
                  }}
                  className="mt-0.5 flex flex-col items-center justify-center px-1 py-1.5 rounded-xl transition-all duration-300 w-14 cursor-pointer active:scale-95 shrink-0 bg-gradient-to-b from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] text-black font-black shadow-[0_0_12px_rgba(232,200,150,0.45)]"
                >
                  <Briefcase className="w-3.5 h-3.5 stroke-[2.4] shrink-0" />
                  <span className="text-[6.5px] font-black uppercase tracking-tighter leading-[1.1] mt-1 text-center break-words max-w-full">
                    Register for Career Fair
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

export default MobileNav;

