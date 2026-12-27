import { lazy, Suspense, useEffect, useState } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}
import BackgroundFaceParallax from './components/BackgroundFaceParallax';
import ScrollProgressBar from './components/ScrollProgressBar';
import Navbar from './components/Navbar';
import AboutSection from './sections/AboutSection';
import FooterSection from './sections/FooterSection';
import HeroSection from './sections/HeroSection';
import StatsSection from './sections/StatsSection';
// TechEventHubSection temporarily removed per user request (kept in timeline)
import TimelineSection from './sections/TimelineSection';
import LazySection from './components/LazySection';
import CareerFairModal from './components/CareerFairModal';
import { SnowOverlay } from './components/ui/snow-effect-hero-section';
import { forceMountSection, scrollToSection } from './lib/sectionNavigation';

const YouTubeChannelSection = lazy(() => import('./sections/YouTubeChannelSection'));
const TechHubSection = lazy(() => import('./sections/TechHubSection'));
const KeynoteSpeakersSection = lazy(() => import('./sections/KeynoteSpeakersSection'));
const InterviewHighlightsSection = lazy(() => import('./sections/InterviewHighlightsSection'));
const GallerySection = lazy(() => import('./sections/GallerySection'));
const ReviewsSection = lazy(() => import('./sections/ReviewsSection'));
const PartnersSection = lazy(() => import('./sections/PartnersSection'));
const TeamSection = lazy(() => import('./sections/TeamSection'));
const QASection = lazy(() => import('./sections/QASection'));
const MagazineReaderPage = lazy(() => import('./pages/MagazineReaderPage'));
import SiteLoadingScreen from './components/SiteLoadingScreen';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

import {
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
} from 'lucide-react';
import MobileNav, { NavItem } from './components/ui/mobile-nav';

export default function App() {
  const [currentPath, setCurrentPath] = useState(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const isTechHubRegisterRoute =
    (currentPath.replace(/\/+$/, '') || '/') === '/techhub_register';
  const [isSiteLoaded, setIsSiteLoaded] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (window.location.pathname.replace(/\/+$/, '') || '/') === '/techhub_register';
  });

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  useEffect(() => {
    if (currentPath.startsWith('/magazine-reader')) return;

    // Ensure site starts at #hero or scrolls cleanly to initial #hash target (e.g. /#about) or /techhub_register
    const scrollToTargetAfterMount = (targetId: string) => {
      const attemptScroll = () => {
        const target = document.getElementById(targetId);
        if (!target) return false;
        target.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        return true;
      };

      window.requestAnimationFrame(() => {
        if (!attemptScroll()) {
          const onLayout = () => {
            if (attemptScroll()) {
              window.removeEventListener('expo:layout-change', onLayout);
            }
          };
          window.addEventListener('expo:layout-change', onLayout);
        }
      });
    };

    if (isTechHubRegisterRoute) {
      forceMountSection('tech-hub');
      scrollToTargetAfterMount('register');
    } else if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } else {
      const hashId = decodeURIComponent(window.location.hash.slice(1));
      if (hashId) {
        forceMountSection(hashId === 'register' ? 'tech-hub' : hashId);
        scrollToTargetAfterMount(hashId);
      }
    }

    const handleHashChange = () => {
      if (!window.location.hash) return;
      const hashId = decodeURIComponent(window.location.hash.slice(1));
      if (hashId === 'register') forceMountSection('tech-hub');
      if (hashId) scrollToSection(hashId);
    };
    window.addEventListener('hashchange', handleHashChange);

    // Touch-primary devices keep native momentum scrolling (syncTouch is false),
    // so skip Lenis listeners and continuous GSAP ticker callbacks on touch screens.
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarsePointer) {
      return () => {
        window.removeEventListener('hashchange', handleHashChange);
      };
    }

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.2,
      syncTouch: false,
    });

    window.__lenis = lenis;

    // Sync Lenis scroll events with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Drive Lenis RAF loop through GSAP's ticker to eliminate frame collisions & lag
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      lenis.off('scroll', ScrollTrigger.update);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      delete window.__lenis;
    };
  }, [currentPath]);

  // Mobile Navigation Section Links Configuration (All 11 sections)
  const mobileNavItems: NavItem[] = [
    { id: 'hero', label: 'Home', href: '#hero', icon: Home },
    { id: 'about', label: 'About', href: '#about', icon: Info },
    { id: 'timeline', label: 'Timeline', href: '#timeline', icon: Clock },
    { id: 'techevent-hub', label: 'Events', href: '#process-card-process-2', icon: Zap },
    { id: 'voices-of-vision', label: 'Voices of Vision', href: '#voices-of-vision', icon: Podcast },
    { id: 'tech-hub', label: 'Tech Hub', href: '#tech-hub', icon: UserPlus },
    { id: 'keynote-speakers', label: 'Speakers', href: '#keynote-speakers', icon: Mic },
    { id: 'interviews', label: 'Interviews', href: '#interviews', icon: Video },
    { id: 'gallery', label: 'Gallery', href: '#gallery', icon: ImageIcon },
    { id: 'reviews', label: 'Reviews', href: '#reviews', icon: Star },
    { id: 'partners', label: 'Partners', href: '#partners', icon: Handshake },
    { id: 'team', label: 'Team', href: '#team', icon: Users },
    { id: 'faq', label: 'FAQ', href: '#faq', icon: HelpCircle },
  ];



  if (currentPath.startsWith('/magazine-reader')) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen w-full bg-[#0C0C0C] flex flex-col items-center justify-center gap-4 text-[#E8C896] px-6 text-center">
            <div className="size-10 rounded-full border-2 border-[#E8C896]/30 border-t-[#E8C896] animate-spin" />
            <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em]">
              Loading Magazine Reader...
            </p>
          </div>
        }
      >
        <MagazineReaderPage />
      </Suspense>
    );
  }

  return (
    <main className="relative min-h-screen bg-[#0C0C0C] w-full" style={{ overflowX: 'clip' }}>
      {!isSiteLoaded && (
        <SiteLoadingScreen onComplete={() => setIsSiteLoaded(true)} />
      )}
      <ScrollProgressBar />
      <Navbar />
      <BackgroundFaceParallax />
      <SnowOverlay />

      {/* Foreground Content Stack */}
      <div className="relative z-10 w-full">
        {/* Transparent Hero reveals fixed magazine background */}
        <div className="relative z-10 w-full bg-transparent">
          <HeroSection />
        </div>

        {/* Every section below Hero has a solid opaque background */}
        <div className="relative z-20 w-full bg-[#0C0C0C]">
          <StatsSection />

          {/* Shared Container for About & Timeline */}
          <div className="relative w-full">
            <AboutSection />
            <TimelineSection />
          </div>

          {/* Standalone TechEventHubSection removed temporarily - retained in Timeline */}
          <LazySection id="voices-of-vision" minHeightClassName="min-h-[1308px] md:min-h-[1620px]">
            <YouTubeChannelSection />
          </LazySection>
          <LazySection id="tech-hub" minHeightClassName="min-h-[760px] md:min-h-[820px]">
            <TechHubSection defaultOpenCommunity={isTechHubRegisterRoute} />
          </LazySection>
          <LazySection id="keynote-speakers" minHeightClassName="min-h-[1378px] md:min-h-[1362px]">
            <KeynoteSpeakersSection />
          </LazySection>
          <LazySection id="interviews" minHeightClassName="min-h-[1350px] md:min-h-[1090px]">
            <InterviewHighlightsSection />
          </LazySection>
          <LazySection id="gallery" minHeightClassName="min-h-[2683px] md:min-h-[1138px]">
            <GallerySection />
          </LazySection>
          <LazySection id="reviews" minHeightClassName="min-h-[1060px] md:min-h-[949px]">
            <ReviewsSection />
          </LazySection>
          <LazySection id="partners" minHeightClassName="min-h-[2375px] md:min-h-[1597px]">
            <PartnersSection />
          </LazySection>
          <LazySection id="team" minHeightClassName="min-h-[823px] md:min-h-[900px]">
            <TeamSection />
          </LazySection>
          <LazySection id="faq" minHeightClassName="min-h-[1511px] md:min-h-[1416px]">
            <QASection />
          </LazySection>
        </div>
      </div>

      {/* Background Sticky Reveal Footer */}
      <div className="sticky bottom-0 z-0 w-full bg-[#0C0C0C]">
        <FooterSection />
      </div>

      {/* Mobile Floating Bottom Nav Bar */}
      <MobileNav items={mobileNavItems} />

      {/* Career Fair Pre-Registration Popup Notice */}
      {!isTechHubRegisterRoute && <CareerFairModal />}
    </main>
  );
}
