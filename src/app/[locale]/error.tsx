'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errorPage');

  useEffect(() => {
    // Journalisation minimale sans exposer de détails techniques dans l'interface
    console.error('[error-boundary]', error.digest || 'unhandled');
  }, [error]);

  return (
    <main className="min-h-screen bg-white text-black flex items-center justify-center px-5 sm:px-8">
      <div className="max-w-lg w-full space-y-6 text-center">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-500">
          {t('status')}
        </p>
        <h1 className="font-display uppercase text-3xl sm:text-5xl tracking-tight text-black font-normal">
          {t('title')}
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
          {t('description')}
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-black text-white font-mono text-xs uppercase tracking-[0.16em] hover:bg-zinc-800 transition-colors min-h-[48px] cursor-pointer"
          >
            {t('retry')}
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl border border-black/[0.15] hover:border-black text-black font-mono text-xs uppercase tracking-[0.16em] transition-colors min-h-[48px]"
          >
            {t('backHome')}
          </Link>
        </div>
      </div>
    </main>
  );
}
