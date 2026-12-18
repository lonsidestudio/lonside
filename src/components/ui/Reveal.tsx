'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Reveal — Apparition horlogère fluide au scroll (translation 22 px + fondu 560 ms).
 * 100 % visible en SSR et au-dessus de la ligne de flottaison (zéro impact LCP/SEO) ;
 * masque instantanément sans flash les blocs sous le viewport puis les révèle doucement à l'entrée.
 */
export default function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'visible' | 'hidden'>('visible');

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const rect = element.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.92) {
      return;
    }

    const hideFrame = requestAnimationFrame(() => {
      setState('hidden');
    });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('visible');
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -44px 0px' }
    );

    observer.observe(element);
    return () => {
      cancelAnimationFrame(hideFrame);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={state}
      style={state === 'visible' && delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-block ${className}`}
    >
      {children}
    </div>
  );
}
