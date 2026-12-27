import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { notifyLayoutChange, registerLazySection } from '../lib/sectionNavigation';

export interface LazySectionProps {
  id: string;
  minHeightClassName: string;
  rootMargin?: string;
  children: ReactNode;
}

function MountedNotifier({ id, children }: { id: string; children: ReactNode }) {
  useEffect(() => {
    notifyLayoutChange();
  }, [id]);

  return <>{children}</>;
}

/**
 * Defers mounting heavy below-the-fold sections until near the viewport (600px),
 * while preserving the section id and realistic height for anchor scrolling.
 */
export default function LazySection({
  id,
  minHeightClassName,
  rootMargin = '600px 0px',
  children,
}: LazySectionProps) {
  const [isMounted, setIsMounted] = useState(false);
  const placeholderRef = useRef<HTMLElement>(null);

  const triggerMount = useCallback(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    return registerLazySection(id, triggerMount);
  }, [id, triggerMount]);

  useEffect(() => {
    if (isMounted) return;
    const el = placeholderRef.current;
    if (!el || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      setIsMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setIsMounted(true);
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isMounted, rootMargin]);

  if (!isMounted) {
    return (
      <section
        id={id}
        ref={placeholderRef}
        className={`relative z-10 w-full bg-[#0C0C0C] ${minHeightClassName}`}
        aria-busy="true"
      />
    );
  }

  return (
    <Suspense
      fallback={
        <section
          id={id}
          className={`relative z-10 w-full bg-[#0C0C0C] ${minHeightClassName}`}
          aria-busy="true"
        />
      }
    >
      <MountedNotifier id={id}>{children}</MountedNotifier>
    </Suspense>
  );
}
