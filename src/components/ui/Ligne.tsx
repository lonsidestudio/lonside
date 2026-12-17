'use client';

import { useEffect, useRef, useState } from 'react';

interface LigneProps {
  className?: string;
}

/**
 * La Ligne — signature visuelle de la charte Lonside.
 * Trait horizontal de 1 px qui se dessine en 350 ms quand il entre dans le viewport.
 * Avec prefers-reduced-motion, le trait est affiché d'emblée, sans animation (voir globals.css).
 */
export default function Ligne({ className = '' }: LigneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-drawn={drawn}
      className={`ligne h-px w-full bg-black/20 ${className}`}
    />
  );
}
