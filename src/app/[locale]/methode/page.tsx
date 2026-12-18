import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Engagements from '@/components/engagements/Engagements';
import Reveal from '@/components/ui/Reveal';
import { Link } from '@/lib/i18n/navigation';
import { siteConfig } from '@/lib/site-config';
import type { Locale } from '@/lib/keystatic/reader';

interface MethodPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: MethodPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'methodPage' });
  const title = t('metaTitle');
  const description = t('metaDescription');
  const frUrl = `${siteConfig.siteUrl}/methode`;
  const enUrl = `${siteConfig.siteUrl}/en/method`;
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

export default async function MethodPage({ params }: MethodPageProps) {
  const { locale } = await params;
  const currentLocale: Locale = locale === 'en' ? 'en' : 'fr';
  setRequestLocale(currentLocale);

  const [t, tCommon] = await Promise.all([
    getTranslations({ locale: currentLocale, namespace: 'methodPage' }),
    getTranslations({ locale: currentLocale, namespace: 'common' }),
  ]);

  const diagnosticSteps = t.raw('diagnosticSteps') as Array<{ num: string; title: string; desc: string }>;
  const sprintSteps = t.raw('sprintSteps') as Array<{ num: string; title: string; desc: string }>;
  const scopeChangeOptions = t.raw('scopeChangeOptions') as Array<{ badge: string; title: string; desc: string }>;
  const exclusions = t.raw('exclusions') as string[];

  const homeUrl = currentLocale === 'en' ? `${siteConfig.siteUrl}/en` : `${siteConfig.siteUrl}/`;
  const canonicalUrl =
    currentLocale === 'en' ? `${siteConfig.siteUrl}/en/method` : `${siteConfig.siteUrl}/methode`;

  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: t('metaTitle'),
    description: t('metaDescription'),
    isPartOf: { '@id': `${siteConfig.siteUrl}/#website` },
    about: { '@id': `${siteConfig.siteUrl}/#organization` },
    inLanguage: currentLocale === 'en' ? 'en-US' : 'fr-FR',
  };

  const howToJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: t('h1'),
    description: t('intro'),
    step: [...diagnosticSteps, ...sprintSteps].map((step, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: step.title,
      text: step.desc,
    })),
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
          __html: JSON.stringify([webPageJsonLd, howToJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />
      <main className="flex-1 bg-white text-black pt-28 sm:pt-36 pb-20 sm:pb-28">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 space-y-14 sm:space-y-20">
          <header className="space-y-5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-black" />
              <span>{t('eyebrow')}</span>
            </div>
            <h1 className="font-display uppercase text-3xl sm:text-5xl lg:text-[3.5rem] tracking-tight leading-[1.03] text-black font-normal">
              {t('h1')}
            </h1>
            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">{t('intro')}</p>
          </header>

          {/* Phase 1 : Le diagnostic à prix fixe (bloc obsidienne) */}
          <section
            className="rounded-2xl bg-zinc-950 text-white border border-black p-7 sm:p-10 lg:p-12 space-y-8 relative overflow-hidden"
            aria-labelledby="method-diagnostic-heading"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }}
            />
            <div className="relative z-10 space-y-3 max-w-3xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-400">
                {t('diagnosticEyebrow')}
              </p>
              <h2
                id="method-diagnostic-heading"
                className="font-display uppercase text-2xl sm:text-4xl tracking-tight text-white font-normal"
              >
                {t('diagnosticTitle')}
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {t('diagnosticIntro')}
              </p>
            </div>

            <ol className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5">
              {diagnosticSteps.map((step) => (
                <li
                  key={step.num}
                  className="p-6 rounded-xl border border-white/12 bg-white/[0.04] space-y-3"
                >
                  <span className="font-mono text-lg text-white font-medium block">{step.num}</span>
                  <h3 className="font-display uppercase text-xl text-white font-normal leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{step.desc}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Phase 2 : Le sprint de mise en production */}
          <Reveal>
            <section className="space-y-8" aria-labelledby="method-sprint-heading">
            <div className="space-y-3 max-w-3xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
                {t('sprintEyebrow')}
              </p>
              <h2
                id="method-sprint-heading"
                className="font-display uppercase text-2xl sm:text-4xl tracking-tight text-black font-normal"
              >
                {t('sprintTitle')}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                {t('sprintIntro')}
              </p>
            </div>

            <ol className="space-y-4">
              {sprintSteps.map((step) => (
                <li
                  key={step.num}
                  className="p-6 sm:p-7 rounded-2xl border border-black/[0.08] bg-white flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-8"
                >
                  <span className="font-mono text-sm px-3 py-1 rounded-lg bg-black text-white whitespace-nowrap self-start shrink-0">
                    {step.num}
                  </span>
                  <div className="space-y-2">
                    <h3 className="font-display uppercase text-xl text-black font-normal">
                      {step.title}
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            </section>
          </Reveal>

          {/* Gestion des évolutions hors périmètre */}
          <Reveal>
            <section className="space-y-6">
            <div className="space-y-2 max-w-3xl">
              <h2 className="font-display uppercase text-2xl sm:text-4xl tracking-tight text-black font-normal">
                {t('scopeChangeTitle')}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                {t('scopeChangeIntro')}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {scopeChangeOptions.map((option) => (
                <div
                  key={option.title}
                  className="p-6 sm:p-7 rounded-xl border border-black/[0.1] bg-zinc-50/40 flex flex-col justify-start gap-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
                    <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-500">
                      {option.badge}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-black shrink-0" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display uppercase text-xl text-black tracking-tight leading-snug font-normal">
                      {option.title}
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">{option.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            </section>
          </Reveal>

          {/* Ce qui est exclu */}
          <Reveal>
            <section className="rounded-2xl border border-black/[0.08] bg-white p-7 sm:p-9 space-y-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
              {t('exclusionsLabel')}
            </p>
            <ul className="space-y-2.5 text-sm text-zinc-700">
              {exclusions.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="font-mono text-xs text-zinc-400 mt-0.5">—</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
            </section>
          </Reveal>

          {/* Engagements contractuels (masqués par défaut tant que la CAE ne les a pas validés) */}
          <Engagements locale={currentLocale} />

          {/* Orientation discrète vers les deux portes */}
          <div className="border-t border-black/[0.08] pt-8 flex flex-wrap items-center gap-6 text-xs font-mono uppercase tracking-[0.14em]">
            <Link
              href="/prototype"
              className="inline-flex items-center gap-1.5 text-black underline underline-offset-4 hover:text-zinc-600 min-h-[44px]"
            >
              <span>{t('linkPrototype')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/ia"
              className="inline-flex items-center gap-1.5 text-black underline underline-offset-4 hover:text-zinc-600 min-h-[44px]"
            >
              <span>{t('linkIa')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
