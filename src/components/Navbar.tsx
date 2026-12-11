import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { scrollToSection } from '../lib/sectionNavigation';
import { CAREER_FAIR_REGISTRATION_URL } from '../data/links';
import {
  Home,
  Info,
  Clock,
  Podcast,
  UserPlus,
  Mic,
  Video,
  Image as ImageIcon,
  Star,
  Handshake,
  Users,
  HelpCircle,
} from 'lucide-react';

export const NAV_LINKS = [
  { name: 'Home', href: '#hero', icon: Home },
  { name: 'About', href: '#about', icon: Info },
  { name: 'Timeline', href: '#timeline', icon: Clock },
  { name: 'Voices of Vision', href: '#voices-of-vision', icon: Podcast },
  { name: 'Join Community', href: '#register', icon: UserPlus },
  { name: 'Speakers', href: '#keynote-speakers', icon: Mic },
  { name: 'Interviews', href: '#interviews', icon: Video },
  { name: 'Gallery', href: '#gallery', icon: ImageIcon },
  { name: 'Reviews', href: '#reviews', icon: Star },
  { name: 'Partnership', href: '#partners', icon: Handshake },
  { name: 'Team', href: '#team', icon: Users },
  { name: 'FAQ', href: '#faq', icon: HelpCircle },
];

export default function Navbar() {
  const [activeSection, setActiveSection] = useState('#hero');
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const isVisibleRef = useRef(true);
  const activeSectionRef = useRef('#hero');

  useEffect(() => {
    let ticking = false;
    let measureRaf: number | null = null;

    // Cache section bounding offsets to avoid querying layout on every RAF tick
    let sectionPositions: { id: string; top: number; height: number }[] = [];
    const measureSections = () => {
      measureRaf = null;
      const sectionIds = NAV_LINKS.map((link) => link.href.replace('#', ''));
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
          const lastScrollY = lastScrollYRef.current;
          const delta = scrollY - lastScrollY;

          // Hero threshold: When in the top Hero area, always keep navbar visible
          let nextVisible = isVisibleRef.current;
          if (scrollY < 120) {
            nextVisible = true;
          } else {
            if (delta > 6) {
              nextVisible = false;
            } else if (delta < -6) {
              nextVisible = true;
            }
          }

          if (nextVisible !== isVisibleRef.current) {
            isVisibleRef.current = nextVisible;
            setIsVisible(nextVisible);
          }

          lastScrollYRef.current = scrollY;

          // Determine current active section from cached positions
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
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToSection(href, 1.2);
  };

  return (
    <>
      {/* DESKTOP TOP NAVBAR */}
      <motion.header
        initial={{ y: 0, opacity: 1 }}
        animate={{
          y: isVisible ? 0 : '-120%',
          opacity: isVisible ? 1 : 0,
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-[100] pointer-events-none hidden md:flex justify-center px-3 xl:px-6 pt-4 sm:pt-5"
      >
        <nav
          className={`transition-all duration-300 ease-out flex items-center justify-between gap-2 xl:gap-3 w-full max-w-[1440px] rounded-3xl xl:rounded-full bg-[#121212]/80 backdrop-blur-2xl border border-white/15 px-3 lg:px-4 xl:px-5 py-2 shadow-[0_15px_40px_rgba(0,0,0,0.85)] ${
            isVisible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {/* Left Side: Exposition SVG Brand Logo */}
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, '#hero')}
            className="flex items-center pl-1 pr-1.5 xl:pr-2 py-0.5 rounded-full group transition-transform duration-300 hover:scale-105 shrink-0 cursor-pointer"
          >
            <img
              src="/resources/Expo_Issue_22_logo.svg"
              alt="Exposition — University-Industry Engagement Platform, University of Kelaniya"
              width={1420}
              height={307}
              className="h-6 xl:h-7 2xl:h-8 w-auto object-contain filter drop-shadow-[0_0_12px_rgba(201,162,95,0.3)] group-hover:drop-shadow-[0_0_18px_rgba(201,162,95,0.6)] transition-all"
            />
          </a>

          {/* Center & Right: Navigation Links & Career Fair CTA */}
          <div className="flex flex-wrap xl:flex-nowrap items-center justify-end gap-0.5 xl:gap-1 py-0.5 min-w-0">
            {NAV_LINKS.filter((l) => l.name !== 'Home').map((link) => {
              const isActive = activeSection === link.href;

              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`relative px-2 xl:px-2.5 2xl:px-3 py-1.5 text-[11px] xl:text-xs 2xl:text-[13px] font-bold tracking-wide transition-all duration-300 whitespace-nowrap rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C896] focus-visible:outline-offset-2 ${
                    isActive
                      ? 'text-black font-black bg-gradient-to-r from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] scale-105'
                      : 'text-zinc-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{link.name}</span>
                </a>
              );
            })}
            <a
              href={CAREER_FAIR_REGISTRATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 shrink-0 px-3 xl:px-3.5 py-1.5 text-[11px] xl:text-xs font-extrabold tracking-wide whitespace-nowrap rounded-full text-black bg-gradient-to-r from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] shadow-[0_0_16px_rgba(232,200,150,0.35)] hover:brightness-110 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              Register for Career Fair
            </a>
          </div>
        </nav>
      </motion.header>
    </>
  );
}
