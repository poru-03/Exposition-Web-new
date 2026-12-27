import { useRef, useState, useEffect } from "react"
import { motion, useScroll, useTransform, useReducedMotion, useMotionValueEvent, MotionValue } from "framer-motion"
import {
  Radio,
  Globe,
  Users,
  Briefcase,
  BookOpen,
  Zap,
  ArrowRight,
  Bell,
} from "lucide-react"
import Loader from "@/components/ui/loader-15"
import { CAREER_FAIR_REGISTRATION_URL, TECH_HUB_PORTAL_URL } from "@/data/links"

export function DemoOne() {
  return <Loader />
}

export type PhaseItem = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  fallbackImage: string;
  imageWidth: number;
  imageHeight: number;
  icon: any;
  deliverables: string[];

  isComingSoon?: boolean;
};

export const PROCESS_PHASES: PhaseItem[] = [
  {
    id: "process-1",
    number: "01",
    title: "Voices of Vision Podcast Series",
    subtitle: "Leadership Insights and Industry Conversations",
    description:
      "Voices of Vision is the official Exposition podcast series produced by the Department of Industrial Management at the University of Kelaniya. It features conversations with industry leaders, founders, and professionals on technology, entrepreneurship, and career growth. Episodes from previous recordings are currently being published, and new episodes recorded for Issue 22 will be released throughout 2027.",
    image: "/podcast-banner-opt.webp",
    fallbackImage: "/podcast-banner.png",
    imageWidth: 840,
    imageHeight: 399,
    icon: Radio,
    deliverables: ["Executive Interviews", "Ongoing Episode Releases", "Issue 22 Episodes in 2027"],
  },
  {
    id: "process-2",
    number: "02",
    title: "University Tech Events Hub",
    subtitle: "Innovation Network & Hackathons",
    description:
      "A live digital platform aggregating university-level tech events across Sri Lanka including hackathons, robotics competitions, and innovation challenges.",
    image: "/resources/magazine/Edify.webp",
    fallbackImage: "/resources/magazine/Edify.png",
    imageWidth: 800,
    imageHeight: 450,
    icon: Globe,
    deliverables: ["Hackathons", "Robotics Competitions", "Innovation Challenges"],
  },
  {
    id: "process-3",
    number: "03",
    title: "Industrial Forum",
    subtitle: "29 January 2027 thought leadership event",
    description:
      "Scheduled for 29 January 2027, the Industrial Forum is a thought leadership event bringing together industry experts, academics, and students. The forum focuses on insightful conversations and real perspectives that equip the next generation of graduates for an evolving future.",
    image: "/resources/magazine/forum.webp",
    fallbackImage: "/resources/magazine/forum.png",
    imageWidth: 800,
    imageHeight: 450,
    icon: Users,
    deliverables: ["29 January 2027", "Expert Dialogue", "Industry Perspectives"],
  },
  {
    id: "process-4",
    number: "04",
    title: "Exposition Career Fair",
    subtitle: "25 January 2027 recruitment event",
    description:
      "The Exposition Career Fair is scheduled for 25 January 2027 at the University of Kelaniya. This event connects undergraduates and fresh graduates with career opportunities across diverse fields. Planned offerings include walk-in interviews and direct networking with leading multinational companies looking to recruit university talent.",
    image: "/resources/career-fair-interviews.webp",
    fallbackImage: "/resources/career-fair-interviews.jpg",
    imageWidth: 800,
    imageHeight: 533,
    icon: Briefcase,
    deliverables: ["Walk-in Interviews", "Multinational Companies", "25 January 2027"],
  },
  {
    id: "process-5",
    number: "05",
    title: "Exposition Magazine",
    subtitle: "First University Business Publication",
    description:
      "Exposition Magazine is the pioneer university business magazine in Sri Lanka, bridging the worlds of information technology and management for over two decades. Produced by the Department of Industrial Management at the University of Kelaniya, Issue 22 is currently in active development to deliver student research and industry thought leadership.",
    image: "/resources/magazine-issue-21-event.webp",
    fallbackImage: "/resources/magazine-issue-21-event.jpg",
    imageWidth: 800,
    imageHeight: 533,
    icon: BookOpen,
    deliverables: ["First Business Magazine", "Issue 22 in Development", "IT and Management"],
  },
  {
    id: "process-6",
    number: "06",
    title: "Exposition Magazine Launch",
    subtitle: "29 January 2027 Issue 22 Unveiling",
    description:
      "Scheduled for 29 January 2027, the closing event of Industrial Week and the official launch of Exposition Issue 22.",
    image: "/resources/magazine-launch.webp",
    fallbackImage: "/resources/magazine-launch.jpg",
    imageWidth: 800,
    imageHeight: 533,
    icon: Zap,
    deliverables: ["29 January 2027", "Issue 22 Launch", "Closing Ceremony"],
  },
]

const TAB_MARGIN_DESKTOP = 46
const TAB_MARGIN_MOBILE = 36
const RAIL_OFFSET_TOP = 22

interface ProcessCardItemProps {
  phase: PhaseItem;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  onSelect: (index: number) => void;
  stickyTop: number;
  shouldReduceMotion: boolean | null;
}

function ProcessCardItem({
  phase,
  index,
  total,
  scrollYProgress,
  onSelect,
  stickyTop,
  shouldReduceMotion,
}: ProcessCardItemProps) {
  const Icon = phase.icon
  const segment = 1 / (total - 1)
  const start = (index - 1) * segment
  const end = index * segment

  // Card 0 is always at its resting position.
  // Cards 1..5 smoothly glide into their exact stacked tab position as scroll progress reaches their range.
  const y = useTransform(
    scrollYProgress,
    index === 0 ? [0, 1] : [start, end],
    index === 0 || shouldReduceMotion ? [0, 0] : [550, 0],
    { clamp: true }
  )

  const opacity = useTransform(
    scrollYProgress,
    index === 0 ? [0, 1] : [start, Math.min(start + 0.05, end)],
    index === 0 ? [1, 1] : [0, 1],
    { clamp: true }
  )

  return (
    <motion.div
      id={`process-card-${phase.id}`}
      style={{
        top: `${stickyTop}px`,
        zIndex: 10 + index,
        y,
        opacity: shouldReduceMotion && index > 0 ? opacity : 1,
      }}
      className="absolute inset-x-0 w-full"
    >
      {/* Fallback anchor for backward compatibility with #techevent-hub */}
      {phase.id === "process-2" && (
        <div id="techevent-hub" className="absolute -top-24 left-0 pointer-events-none" />
      )}
      <div className="group relative w-full h-[430px] sm:h-[440px] flex flex-col rounded-2xl sm:rounded-3xl border border-white/15 bg-[#121212] shadow-[0_25px_60px_rgba(0,0,0,0.95)] transition-colors duration-200 hover:border-[#B8894F]/50 overflow-hidden">
        {/* Top Tab Header Bar (Always cleanly exposed at top margin) */}
        <div
          onClick={() => onSelect(index)}
          className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-4 border-b border-white/10 bg-[#181818] cursor-pointer hover:bg-[#1f1f1f] transition-colors select-none shrink-0"
          title={`Click to jump to ${phase.title}`}
        >
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <div className="rounded-full size-7 sm:size-9 bg-[#222222] border border-white/15 text-xs sm:text-sm font-black flex justify-center items-center text-[#E8C896] shadow-[0_0_12px_rgba(216,216,216,0.15)] shrink-0">
              {phase.number}
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 min-w-0">
              <h3 className="text-xs sm:text-base md:text-lg font-bold uppercase tracking-tight text-white truncate">
                {phase.title}
              </h3>
              <span className="hidden sm:inline-block text-[0.65rem] sm:text-xs font-semibold uppercase tracking-wider text-neutral-400 truncate">
                {phase.subtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-[#E8C896]" />
          </div>
        </div>

        {/* Card Body Content */}
        <div className="flex-1 min-h-0 flex flex-col justify-between p-3 sm:p-6 gap-2 sm:gap-4 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <div className="space-y-2 sm:space-y-3.5 shrink-0">
            {/* YouTube-style Subscribe Bar for Voices of Vision */}
            {phase.id === "process-1" && (
              <div className="flex items-center justify-between gap-2.5 sm:gap-3 bg-white rounded-xl sm:rounded-full px-2.5 sm:px-4 py-1.5 sm:py-2 text-black shadow-[0_10px_25px_rgba(0,0,0,0.5)] border border-neutral-200 max-w-lg">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="relative size-7 sm:size-10 rounded-full border-2 border-red-600 p-0.5 overflow-hidden shrink-0 bg-neutral-900">
                    <img
                      src="/podcast-logo-v3.webp"
                      alt="Voices of Vision Podcast Logo — Exposition, University of Kelaniya"
                      width={120}
                      height={120}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.fallbackApplied) {
                          target.dataset.fallbackApplied = '1';
                          target.src = '/podcast-logo-v3.png';
                        }
                      }}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div className="flex flex-col min-w-0 leading-tight">
                    <span className="text-[0.7rem] sm:text-sm font-extrabold uppercase tracking-tight text-neutral-900 truncate">
                      Voices of Vision
                    </span>
                    <span className="text-[0.6rem] sm:text-[0.65rem] font-medium text-neutral-500 truncate">
                      Official Podcast Channel
                    </span>
                  </div>
                </div>

                <a
                  href="https://www.youtube.com/@VoicesofVision"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 sm:gap-1.5 bg-red-600 hover:bg-red-700 active:scale-95 transition-all text-white text-[0.65rem] sm:text-xs font-extrabold uppercase tracking-wider px-2.5 sm:px-4 py-1 sm:py-2 rounded-full shadow-md shrink-0 cursor-pointer"
                >
                  <span>Subscribe</span>
                  <Bell className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                </a>
              </div>
            )}

            {/* Tech Hub Live Portal CTA Bar */}
            {phase.id === "process-2" && (
              <div className="flex items-center justify-between gap-2 sm:gap-3 bg-white rounded-xl sm:rounded-full px-2.5 sm:px-4 py-1.5 sm:py-2 text-black shadow-[0_10px_25px_rgba(0,0,0,0.5)] border border-neutral-200 max-w-lg">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="relative size-7 sm:size-10 rounded-full border-2 border-[#B8894F] bg-neutral-900 flex items-center justify-center shrink-0">
                    <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E8C896]" />
                  </div>
                  <div className="flex flex-col min-w-0 leading-tight">
                    <span className="text-[0.65rem] sm:text-sm font-extrabold uppercase tracking-tight text-neutral-900 truncate">
                      Tech Hub by Exposition
                    </span>
                    <span className="text-[0.58rem] sm:text-[0.65rem] font-medium text-neutral-500 truncate">
                      University Tech Network • Live
                    </span>
                  </div>
                </div>

                <a
                  href={TECH_HUB_PORTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Tech Hub portal (opens in a new tab)"
                  className="flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-[#B8894F] to-[#E8C896] hover:brightness-110 active:scale-95 transition-all text-black text-[0.6rem] sm:text-xs font-extrabold uppercase tracking-wider px-2.5 sm:px-4 py-1 sm:py-2 rounded-full shadow-md shrink-0 cursor-pointer"
                >
                  <span>Visit Tech Hub</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </a>
              </div>
            )}

            {/* Registration CTA Bar for Exposition Career Fair */}
            {phase.id === "process-4" && (
              <div className="flex items-center justify-between gap-2 sm:gap-3 bg-white rounded-xl sm:rounded-full px-2.5 sm:px-4 py-1.5 sm:py-2 text-black shadow-[0_10px_25px_rgba(0,0,0,0.5)] border border-neutral-200 max-w-lg">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="relative size-7 sm:size-10 rounded-full border-2 border-[#B8894F] bg-neutral-900 flex items-center justify-center shrink-0">
                    <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E8C896]" />
                  </div>
                  <div className="flex flex-col min-w-0 leading-tight">
                    <span className="text-[0.65rem] sm:text-sm font-extrabold uppercase tracking-tight text-neutral-900 truncate">
                      Exposition Career Fair
                    </span>
                    <span className="text-[0.58rem] sm:text-[0.65rem] font-medium text-neutral-500 truncate">
                      25 January 2027 • Open
                    </span>
                  </div>
                </div>

                <a
                  href={CAREER_FAIR_REGISTRATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-[#B8894F] to-[#E8C896] hover:brightness-110 active:scale-95 transition-all text-black text-[0.6rem] sm:text-xs font-extrabold uppercase tracking-wider px-2.5 sm:px-4 py-1 sm:py-2 rounded-full shadow-md shrink-0 cursor-pointer"
                >
                  <span>Register Now</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </a>
              </div>
            )}

            <p className="text-neutral-200 text-[11px] sm:text-base leading-snug sm:leading-relaxed font-normal w-full">
              {phase.description}
            </p>
          </div>

          {phase.isComingSoon ? (
            <div className="flex-1 min-h-[120px] flex flex-col items-center justify-center py-5 sm:py-6 px-3 sm:px-6 rounded-2xl border border-[#B8894F]/30 bg-gradient-to-br from-[#181818] via-[#121212] to-[#0A0A0A] shadow-inner text-center space-y-2 sm:space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#B8894F]/15 px-3.5 py-1 border border-[#B8894F]/40 text-[#E8C896] text-xs sm:text-sm font-bold uppercase tracking-widest animate-pulse">
                <span>Coming Soon</span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-md">
                We're currently building this platform. Stay tuned for exciting upcoming hackathons, tech events, and robotics challenges!
              </p>
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-2 gap-2.5 sm:gap-5 items-stretch pt-1">
              <div className="relative overflow-hidden rounded-xl sm:rounded-2xl border border-white/10 w-full flex-1 min-h-[72px] sm:h-full sm:min-h-[150px] bg-[#0a0a0a] flex items-center justify-center shadow-md">
                <img
                  src={phase.image}
                  alt={`${phase.title} — Exposition Initiative, University of Kelaniya`}
                  width={phase.imageWidth}
                  height={phase.imageHeight}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallbackApplied) {
                      target.dataset.fallbackApplied = '1';
                      target.src = phase.fallbackImage;
                    }
                  }}
                  className={`w-full h-full ${
                    phase.id === "process-1" || phase.image.includes("podcast") || phase.image.includes("logo")
                      ? "object-contain p-2 sm:p-4"
                      : phase.id === "process-2" || phase.id === "process-4" || phase.id === "process-6"
                      ? "object-cover object-[center_22%]"
                      : phase.id === "process-5"
                      ? "object-cover object-[center_80%]"
                      : "object-cover"
                  } transition-transform duration-500 group-hover:scale-105`}
                  loading="lazy"
                  decoding="async"
                />
                <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[#0C0C0C]/80 via-transparent to-transparent pointer-events-none" />
              </div>

              <div className="flex flex-col justify-center gap-1 sm:gap-3 shrink-0 min-w-0">
                <span className="text-[0.65rem] sm:text-xs font-bold uppercase tracking-wider text-[#E8C896]">
                  Key Highlights
                </span>
                <ul className="flex flex-wrap sm:flex-col gap-x-3 gap-y-1 sm:gap-2 text-[11px] sm:text-sm text-neutral-100 font-medium">
                  {phase.deliverables.map((item) => (
                    <li key={item} className="flex items-center gap-1 sm:gap-2">
                      <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#E8C896] shrink-0" />
                      <span className="leading-tight">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export const DemoDark = () => {
  const trackRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const [isMobile, setIsMobile] = useState(false)
  const [activePhaseIndex, setActivePhaseIndex] = useState(0)

  useEffect(() => {
    let rafId: number | null = null;
    const handleResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setIsMobile(window.innerWidth < 640);
      });
    };
    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [])

  const tabMargin = isMobile ? TAB_MARGIN_MOBILE : TAB_MARGIN_DESKTOP
  const railHeight = (PROCESS_PHASES.length - 1) * tabMargin

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  })

  // Synchronize active indicator dot with scroll position without redundant renders
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const segment = 1 / (PROCESS_PHASES.length - 1)
    const idx = Math.min(PROCESS_PHASES.length - 1, Math.max(0, Math.round(latest / segment)))
    setActivePhaseIndex((prev) => (prev !== idx ? idx : prev))
  })

  // Smoothly scroll the container to activate a specific phase
  const scrollToPhase = (targetIndex: number) => {
    if (!trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const trackTop = window.scrollY + rect.top
    const maxScroll = trackRef.current.offsetHeight - window.innerHeight
    if (maxScroll <= 0) return

    const targetFraction = targetIndex / (PROCESS_PHASES.length - 1)
    const targetY = trackTop + targetFraction * maxScroll

    if (window.__lenis) {
      window.__lenis.scrollTo(targetY, { duration: 0.8 })
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" })
    }
  }

  // Handle direct hash navigation to specific process cards (e.g. #process-card-process-2)
  useEffect(() => {
    const hash = window.location.hash
    if (!hash) return
    const matchIdx = PROCESS_PHASES.findIndex((p) => `#process-card-${p.id}` === hash)
    if (matchIdx !== -1) {
      const timer = setTimeout(() => {
        scrollToPhase(matchIdx)
      }, 200)
      return () => clearTimeout(timer)
    }
  }, [])

  return (
    <div className="relative w-full py-6 sm:py-10 bg-transparent">
      {/* Outer Scroll Track: provides predictable, bounded scroll depth */}
      <div
        ref={trackRef}
        className="relative mx-auto max-w-5xl px-3 sm:px-8"
        style={{ height: "300vh" }}
      >
        {/* Pinned Viewport Container: stays pinned while scrolling through cards */}
        <div className="sticky top-14 sm:top-20 w-full flex items-start gap-2.5 sm:gap-6 pt-2">
          {/* Unified Left Rail: 6 dots locked to the exact top offset of each card's tab */}
          <div className="shrink-0 self-start flex flex-col items-center select-none pt-1">
            <div
              className="relative w-7 sm:w-9 flex items-center justify-center"
              style={{ height: `${railHeight + 48}px` }}
            >
              {/* Vertical Track Line */}
              <div
                className="absolute left-1/2 -translate-x-1/2 w-[2.5px] bg-white/20 rounded-full z-10"
                style={{ top: `${RAIL_OFFSET_TOP}px`, height: `${railHeight}px` }}
              />

              {/* Glowing Dynamic Progress Connector - scaleY transform prevents layout reflows */}
              {!shouldReduceMotion && (
                <motion.div
                  className="absolute left-1/2 -translate-x-1/2 w-[2.5px] bg-gradient-to-b from-[#B8894F] via-[#E8C896] to-white shadow-[0_0_18px_rgba(184,137,79,0.7)] rounded-full z-10 origin-top will-change-transform"
                  style={{ top: `${RAIL_OFFSET_TOP}px`, height: `${railHeight}px`, scaleY: scrollYProgress }}
                />
              )}

              {/* Top Gold Marker (center of Dot 01) */}
              <div
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-[#E8C896] shadow-[0_0_12px_rgba(232,200,150,0.8)] z-15 pointer-events-none"
                style={{ top: `${RAIL_OFFSET_TOP}px` }}
              />

              {/* Bottom Gold Marker (center of Dot 06) */}
              <div
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-[#E8C896] shadow-[0_0_12px_rgba(232,200,150,0.8)] z-15 pointer-events-none"
                style={{ top: `${RAIL_OFFSET_TOP + railHeight}px` }}
              />

              {/* 6 Structured Circles — permanently synchronized with card tabs */}
              {PROCESS_PHASES.map((phase, index) => {
                const dotCenterY = RAIL_OFFSET_TOP + index * tabMargin
                const isActive = activePhaseIndex === index

                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => scrollToPhase(index)}
                    style={{ top: `${dotCenterY}px` }}
                    title={`Jump to ${phase.title}`}
                    aria-label={`Scroll to ${phase.title}`}
                    className={`group/dot absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 h-5 w-5 rounded-full bg-white border-2 transition-all duration-300 flex items-center justify-center cursor-pointer ${isActive
                        ? "border-[#E8C896] shadow-[0_0_18px_rgba(232,200,150,1)] scale-125"
                        : "border-black shadow-[0_0_12px_rgba(255,255,255,0.7)] hover:scale-115 hover:border-[#E8C896]"
                      }`}
                  >
                    <div
                      className={`h-2 w-2 rounded-full transition-colors ${isActive ? "bg-[#B8894F]" : "bg-black group-hover/dot:bg-[#B8894F]"
                        }`}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Cards Stack Stage: tabs permanently stand in their assigned positions */}
          <div
            className="relative flex-1 min-w-0 w-full"
            style={{ height: isMobile ? "610px" : "670px" }}
          >
            {PROCESS_PHASES.map((phase, index) => {
              const stickyTop = index * tabMargin

              return (
                <ProcessCardItem
                  key={phase.id}
                  phase={phase}
                  index={index}
                  total={PROCESS_PHASES.length}
                  scrollYProgress={scrollYProgress}
                  onSelect={scrollToPhase}
                  stickyTop={stickyTop}
                  shouldReduceMotion={shouldReduceMotion}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
