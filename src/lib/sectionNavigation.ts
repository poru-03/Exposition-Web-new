import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const mountRegistry = new Map<string, () => void>();
const pendingForceIds = new Set<string>();
let activeNavigationTarget: { id: string; expiresAt: number; immediate: boolean } | null = null;
let layoutRaf: number | null = null;

export function registerLazySection(id: string, mountFn: () => void): () => void {
  mountRegistry.set(id, mountFn);
  if (pendingForceIds.has(id)) {
    pendingForceIds.delete(id);
    mountFn();
  }
  return () => {
    if (mountRegistry.get(id) === mountFn) {
      mountRegistry.delete(id);
    }
  };
}

export function forceMountSection(id: string): void {
  const cleanId = resolveSectionId(id);
  if (!cleanId) return;
  const mountFn = mountRegistry.get(cleanId);
  if (mountFn) {
    mountFn();
  } else {
    pendingForceIds.add(cleanId);
  }
}

export function resolveSectionId(hrefOrId: string): string {
  const id = hrefOrId.replace(/^#/, '');
  return id === 'register' ? 'tech-hub' : id;
}

export function notifyLayoutChange(): void {
  if (typeof window === 'undefined') return;

  if (layoutRaf === null) {
    layoutRaf = window.requestAnimationFrame(() => {
      layoutRaf = null;
      window.dispatchEvent(new CustomEvent('expo:layout-change'));
      ScrollTrigger.refresh();
    });
  }

  if (
    activeNavigationTarget &&
    Date.now() < activeNavigationTarget.expiresAt
  ) {
    const { id: targetId, immediate } = activeNavigationTarget;
    window.requestAnimationFrame(() => {
      const el = document.getElementById(targetId);
      if (!el) return;
      if (window.__lenis) {
        window.__lenis.scrollTo(el, { immediate, duration: 0.6 });
      } else {
        el.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth', block: 'start' });
      }
    });
  }
}

export function scrollToSection(hrefOrId: string, duration = 1.2, updateHash = true): void {
  if (typeof window === 'undefined') return;
  const id = resolveSectionId(hrefOrId);
  if (updateHash && id && window.location.hash !== `#${id}`) {
    window.history.pushState(null, '', `#${id}`);
  }

  if (!id || id === 'hero') {
    activeNavigationTarget = null;
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }

  forceMountSection(id);
  // Native smooth scrolling can be interrupted by sections mounting on touch devices.
  const immediate = duration === 0 || window.matchMedia('(pointer: coarse)').matches;
  activeNavigationTarget = { id, expiresAt: Date.now() + 2500, immediate };

  window.requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { immediate, duration });
    } else {
      el.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth', block: 'start' });
    }
  });
}
