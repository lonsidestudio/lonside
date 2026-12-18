import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import DiagnosticPageView, { type DiagnosticPageCopy } from '@/components/diagnostic/DiagnosticPageView';
import PrototypeAuditDiagram from '@/components/diagrams/PrototypeAuditDiagram';
import { formatEuros, getDiagnosticPrice } from '@/lib/offers';
import { getOffersConfig, type Locale } from '@/lib/keystatic/reader';
import { siteConfig } from '@/lib/site-config';

interface PrototypePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PrototypePageProps): Promise<Metadata> {
  const { locale } = await params;
  const [t, offersConfig] = await Promise.all([
    getTranslations({ locale, namespace: 'prototypePage' }),
    getOffersConfig(),
  ]);
  const price = getDiagnosticPrice('prototype', offersConfig);
  const days = offersConfig.diagnosticPrototype.deliveryBusinessDays;
  const title = t('metaTitle');
  const description = t('metaDescription', {
    days,
    price: formatEuros(price.currentHt, locale),
  });
  const frUrl = `${siteConfig.siteUrl}/prototype`;
  const enUrl = `${siteConfig.siteUrl}/en/prototype`;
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

export default async function PrototypePage({ params }: PrototypePageProps) {
  const { locale } = await params;
  const currentLocale: Locale = locale === 'en' ? 'en' : 'fr';
  setRequestLocale(currentLocale);

  const [t, tCommon, offersConfig] = await Promise.all([
    getTranslations({ locale: currentLocale, namespace: 'prototypePage' }),
    getTranslations({ locale: currentLocale, namespace: 'common' }),
    getOffersConfig(),
  ]);

  const price = getDiagnosticPrice('prototype', offersConfig);
  const days = offersConfig.diagnosticPrototype.deliveryBusinessDays;
  const metaDescription = t('metaDescription', {
    days,
    price: formatEuros(price.currentHt, currentLocale),
  });

  const copy: DiagnosticPageCopy = {
    eyebrow: t('eyebrow'),
    h1: t('h1'),
    forWhomLabel: t('forWhomLabel'),
    forWhom: t('forWhom'),
    problemsLabel: t('problemsLabel'),
    problemsTitle: t('problemsTitle'),
    problems: t.raw('problems') as string[],
    offerLabel: t('offerLabel'),
    offerName: t('offerName'),
    launchPriceBadge: t('launchPriceBadge'),
    priceSuffix: t('priceSuffix'),
    deliveryLabel: t('deliveryLabel'),
    deliveryValue: t('deliveryValue', { days }),
    deliverablesLabel: t('deliverablesLabel'),
    deliverables: t.raw('deliverables') as string[],
    priceNote: t('priceNote'),
    cta: t('cta'),
    faqLabel: t('faqLabel'),
    faqTitle: t('faqTitle'),
    faq: t.raw('faq') as Array<{ q: string; a: string }>,
    fallbackPrompt: t('fallbackPrompt'),
    fallbackLinkText: t('fallbackLinkText'),
  };

  const homeUrl = currentLocale === 'en' ? `${siteConfig.siteUrl}/en` : `${siteConfig.siteUrl}/`;
  const canonicalUrl =
    currentLocale === 'en' ? `${siteConfig.siteUrl}/en/prototype` : `${siteConfig.siteUrl}/prototype`;

  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: t('metaTitle'),
    description: metaDescription,
    isPartOf: { '@id': `${siteConfig.siteUrl}/#website` },
    about: { '@id': `${siteConfig.siteUrl}/#organization` },
    inLanguage: currentLocale === 'en' ? 'en-US' : 'fr-FR',
  };

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${canonicalUrl}#service`,
    name: copy.offerName,
    description: metaDescription,
    serviceType: copy.offerName,
    provider: { '@id': `${siteConfig.siteUrl}/#organization` },
    areaServed: ['FR', 'EU'],
    offers: {
      '@type': 'Offer',
      price: String(price.currentHt),
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
      url: canonicalUrl,
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: tCommon('home'), item: homeUrl },
      { '@type': 'ListItem', position: 2, name: copy.offerName, item: canonicalUrl },
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: copy.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <DiagnosticPageView
      diagnosticKey="prototype"
      locale={currentLocale}
      copy={copy}
      reserveEvent="diagnostic_prototype_reserver"
      fallbackSubject="launch"
      structuredData={[webPageJsonLd, serviceJsonLd, breadcrumbJsonLd, faqJsonLd]}
      diagram={<PrototypeAuditDiagram locale={currentLocale} days={days} />}
      offersConfig={offersConfig}
    />
  );
}
