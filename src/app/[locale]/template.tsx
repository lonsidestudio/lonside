import type { ReactNode } from 'react';

/**
 * Template internationalisé : remonte à chaque changement de route Next.js App Router
 * pour déclencher une transition fluide sur <main> sans affecter la navbar fixe.
 */
export default function LocaleTemplate({ children }: { children: ReactNode }) {
  return (
    <div data-page-transition="true" className="flex-1 flex flex-col">
      {children}
    </div>
  );
}
