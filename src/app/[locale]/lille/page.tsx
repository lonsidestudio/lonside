import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Link } from '@/lib/i18n/navigation';
import { featureFlags } from '@/lib/feature-flags';
import { siteConfig } from '@/lib/site-config';
import type { Locale } from '@/lib/keystatic/reader';

interface LillePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: LillePageProps): Promise<Metadata> {
  if (!featureFlags.lillePage) {
    return {
      title: 'Page introuvable',
      robots: { index: false, follow: false },
    };
  }
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'lillePage' });
  const title = t('metaTitle');
  const description = t('metaDescription');
  const frUrl = `${siteConfig.siteUrl}/lille`;
  const enUrl = `${siteConfig.siteUrl}/en/lille`;
  const canonical = locale === 'en' ? enUrl : frUrl;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages: {
        fr: frUrl,
        en: enUrl,
        'x-default': frUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Lonside Studio',
      locale: locale === 'en' ? 'en_US' : 'fr_FR',
      type: 'website',
      images: [
        {
          url: `${siteConfig.siteUrl}/og?locale=${locale}&title=${encodeURIComponent(title)}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

export default async function LillePage({ params }: LillePageProps) {
  if (!featureFlags.lillePage) {
    notFound();
  }

  const { locale } = await params;
  const currentLocale: Locale = locale === 'en' ? 'en' : 'fr';
  setRequestLocale(currentLocale);

  const t = await getTranslations({ locale: currentLocale, namespace: 'lillePage' });

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-white text-black pt-28 sm:pt-36 pb-20 sm:pb-28">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 space-y-14">
          <header className="space-y-5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-black" />
              <span>{t('eyebrow')}</span>
            </div>
            <h1 className="font-display uppercase text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.04] text-black font-normal">
              {t('h1')}
            </h1>
            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">{t('intro')}</p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <Link
              href="/prototype"
              className="px-6 py-4 rounded-xl bg-black text-white font-mono text-xs uppercase tracking-[0.14em] hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 min-h-[52px]"
            >
              <span>{t('ctaPrototype')}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/ia"
              className="px-6 py-4 rounded-xl bg-black text-white font-mono text-xs uppercase tracking-[0.14em] hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 min-h-[52px]"
            >
              <span>{t('ctaIa')}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
