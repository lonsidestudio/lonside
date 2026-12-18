import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CaeBlock from '@/components/legal/CaeBlock';
import Reveal from '@/components/ui/Reveal';
import { cae, isCaeConfigured } from '@/lib/cae';
import { siteConfig } from '@/lib/site-config';
import type { Locale } from '@/lib/keystatic/reader';

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  const title = t('metaTitle');
  const description = t('metaDescription');
  const frUrl = `${siteConfig.siteUrl}/a-propos`;
  const enUrl = `${siteConfig.siteUrl}/en/about`;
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
      alternateLocale: [locale === 'en' ? 'fr_FR' : 'en_US'],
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
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${siteConfig.siteUrl}/og?locale=${locale}&title=${encodeURIComponent(title)}`],
    },
  };
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  const currentLocale: Locale = locale === 'en' ? 'en' : 'fr';
  setRequestLocale(currentLocale);

  const [t, tCommon] = await Promise.all([
    getTranslations({ locale: currentLocale, namespace: 'about' }),
    getTranslations({ locale: currentLocale, namespace: 'common' }),
  ]);

  const homeUrl = currentLocale === 'en' ? `${siteConfig.siteUrl}/en` : `${siteConfig.siteUrl}/`;
  const canonicalUrl =
    currentLocale === 'en' ? `${siteConfig.siteUrl}/en/about` : `${siteConfig.siteUrl}/a-propos`;
  const caeConfigured = isCaeConfigured();

  const aboutPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: t('schemaName'),
    description: t('metaDescription'),
    isPartOf: { '@id': `${siteConfig.siteUrl}/#website` },
    about: { '@id': `${siteConfig.siteUrl}/#organization` },
    inLanguage: currentLocale === 'en' ? 'en-US' : 'fr-FR',
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: tCommon('home'), item: homeUrl },
      { '@type': 'ListItem', position: 2, name: t('breadcrumbLabel'), item: canonicalUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([aboutPageJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />
      <main className="flex-1 bg-white text-black pt-28 sm:pt-36 pb-20 sm:pb-28">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 space-y-14 sm:space-y-20">
          <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-black" />
                <span>{t('eyebrow')}</span>
              </div>
              <h1 className="font-display uppercase text-3xl sm:text-5xl lg:text-[3.5rem] tracking-tight leading-[1.03] text-black font-normal">
                {t('h1')}
              </h1>
              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">{t('intro')}</p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] lg:aspect-[4/3] w-full rounded-2xl overflow-hidden border border-black/[0.1] bg-zinc-950">
                <Image
                  src="/images/atelier-lumiere.jpg"
                  alt={t('heroImageAlt')}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center grayscale"
                />
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/75 border border-white/15 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-200 select-none">
                  {t('heroImageCaption')}
                </span>
              </div>
            </div>
          </header>

          {/* Bloc 01 — Le réseau */}
          <Reveal>
            <section className="space-y-6" aria-labelledby="about-network-heading">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm text-zinc-500">01</span>
                <h2
                  id="about-network-heading"
                  className="font-display uppercase text-2xl sm:text-4xl tracking-tight text-black font-normal"
                >
                  {t('networkTitle')}
                </h2>
              </div>
              <div className="rounded-2xl border border-black/[0.08] bg-white p-7 sm:p-9 space-y-4 max-w-3xl">
                <p className="text-base sm:text-lg text-black leading-relaxed">{t('networkText')}</p>
                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                  {t('networkDetail')}
                </p>
              </div>
            </section>
          </Reveal>

          {/* Bloc 02 — La structure (CAE) */}
          <Reveal delayMs={80}>
            <section className="space-y-6" aria-labelledby="about-structure-heading">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-sm text-zinc-500">02</span>
              <h2
                id="about-structure-heading"
                className="font-display uppercase text-2xl sm:text-4xl tracking-tight text-black font-normal"
              >
                {t('structureTitle')}
              </h2>
            </div>
            <div className="rounded-2xl border border-black/[0.08] bg-zinc-50/40 p-7 sm:p-9 space-y-6 max-w-3xl">
              <p className="text-base sm:text-lg text-zinc-800 leading-relaxed">
                {caeConfigured
                  ? t('structureConfigured', { caeName: cae.name })
                  : t('structureUnconfigured')}
              </p>
              <CaeBlock locale={currentLocale} />
              <div className="pt-2 border-t border-black/[0.06] flex flex-wrap items-center gap-6 text-xs font-mono text-zinc-600">
                <span>
                  {t('emailLabel')} :{' '}
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="text-black underline underline-offset-4 hover:text-zinc-600"
                  >
                    {siteConfig.contactEmail}
                  </a>
                </span>
                {siteConfig.githubUrl && (
                  <a
                    href={siteConfig.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-black underline underline-offset-4 hover:text-zinc-600"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
            </section>
          </Reveal>
        </div>
      </main>
      <Footer />
    </>
  );
}
