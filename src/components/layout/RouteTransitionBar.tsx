'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from '@/lib/i18n/navigation';

/**
 * RouteTransitionBar — Filet horloger monochrome de 2 px en haut de l'écran
 * qui confirme visuellement chaque transition entre pages (désactivé sous prefers-reduced-motion).
 */
export default function RouteTransitionBar() {
  const pathname = usePathname();
  const prevPathnameRef = useRef<string>(pathname);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'finishing'>('idle');

  // Démarre le filet dès le clic sur un lien interne vers une autre route
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        if (nextUrl.pathname === window.location.pathname) return;
        setPhase('loading');
      } catch {
        // Ignorer les URLs non standard (mailto:, tel:, etc.)
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  // Termine proprement le filet lorsque la nouvelle route est montée
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    const finishTimer = setTimeout(() => setPhase('finishing'), 16);
    const resetTimer = setTimeout(() => setPhase('idle'), 380);
    return () => {
      clearTimeout(finishTimer);
      clearTimeout(resetTimer);
    };
  }, [pathname]);

  if (phase === 'idle') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 inset-x-0 z-[70] h-[2px] overflow-hidden"
    >
      <div
        className={`h-full bg-black origin-left transition-[transform,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          phase === 'loading'
            ? 'duration-500 scale-x-[0.72] opacity-100'
            : 'duration-300 scale-x-100 opacity-0'
        }`}
      />
    </div>
  );
}
