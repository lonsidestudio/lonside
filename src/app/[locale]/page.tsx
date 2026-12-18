import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DemoToProdDiagram from "@/components/diagrams/DemoToProdDiagram";
import DoorMiniSchematic from "@/components/diagrams/DoorMiniSchematic";
import StepArtifactPreview from "@/components/diagrams/StepArtifactPreview";
import TrackedLink from "@/components/analytics/TrackedLink";
import ContactSection from "@/components/home/ContactSection";
import Reveal from "@/components/ui/Reveal";
import { Link } from "@/lib/i18n/navigation";
import { getOffersConfig, getPortfolioProjects, type Locale } from "@/lib/keystatic/reader";
import { formatEuros, getDiagnosticPrice } from "@/lib/offers";
import { siteConfig } from "@/lib/site-config";

interface PageProps {
  params: Promise<{ locale: string }>;
}

const HOME_PROJECT_SLUGS = ["bely", "welqo", "michi"] as const;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  const title = t("defaultTitle");
  const description = t("description");
  const canonicalUrl = locale === "en" ? `${siteConfig.siteUrl}/en` : `${siteConfig.siteUrl}/`;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        fr: `${siteConfig.siteUrl}/`,
        en: `${siteConfig.siteUrl}/en`,
        "x-default": `${siteConfig.siteUrl}/`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Lonside Studio",
      locale: locale === "en" ? "en_US" : "fr_FR",
      alternateLocale: [locale === "en" ? "fr_FR" : "en_US"],
      type: "website",
      images: [
        {
          url: `${siteConfig.siteUrl}/og?locale=${locale}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${siteConfig.siteUrl}/og?locale=${locale}`],
    },
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const currentLocale: Locale = locale === "en" ? "en" : "fr";

  const [tHero, tMeta, tHome, tPrototype, tIa, allProjects, offersConfig] = await Promise.all([
    getTranslations({ locale: currentLocale, namespace: "hero" }),
    getTranslations({ locale: currentLocale, namespace: "metadata" }),
    getTranslations({ locale: currentLocale, namespace: "homeV2" }),
    getTranslations({ locale: currentLocale, namespace: "prototypePage" }),
    getTranslations({ locale: currentLocale, namespace: "iaPage" }),
    getPortfolioProjects(currentLocale),
    getOffersConfig(),
  ]);

  const featuredProjects = HOME_PROJECT_SLUGS.map((slug) =>
    allProjects.find((p) => p.slug === slug)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const steps = tHome.raw("steps") as Array<{
    num: string;
    artifact: string;
    title: string;
    desc: string;
  }>;

  const doorPrototypeBullets = tHome.raw("doorPrototype.bullets") as string[];
  const doorIaBullets = tHome.raw("doorIa.bullets") as string[];
  const atelierPoints = tHome.raw("atelierPoints") as string[];
  const stepPreviews = tHome.raw("stepPreviews") as {
    s1Rows: [string, string, string];
    s2Header: string;
    s2Deducted: string;
    s3Branch: string;
    s3Status: string;
  };

  const sameAsProfiles = [
    siteConfig.githubUrl,
    siteConfig.linkedinUrl,
    siteConfig.twitterUrl,
    siteConfig.youtubeUrl,
  ].filter(Boolean);

  const canonicalUrl = currentLocale === "en" ? `${siteConfig.siteUrl}/en` : `${siteConfig.siteUrl}/`;
  const prototypePrice = getDiagnosticPrice("prototype", offersConfig);
  const iaPrice = getDiagnosticPrice("ia", offersConfig);
  const prototypeDays = offersConfig.diagnosticPrototype.deliveryBusinessDays;
  const iaDays = offersConfig.diagnosticIa.deliveryBusinessDays;
  const prototypePriceFormatted = formatEuros(prototypePrice.currentHt, currentLocale);
  const iaPriceFormatted = formatEuros(iaPrice.currentHt, currentLocale);
  const prototypeMetaDescription = tPrototype("metaDescription", {
    days: prototypeDays,
    price: prototypePriceFormatted,
  });
  const iaMetaDescription = tIa("metaDescription", {
    days: iaDays,
    price: iaPriceFormatted,
  });

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.siteUrl}/#website`,
    url: `${siteConfig.siteUrl}/`,
    name: "Lonside",
    alternateName: ["Lonside Studio", "lonside"],
    description: tMeta("description"),
    inLanguage: ["fr-FR", "en-US"],
    publisher: {
      "@id": `${siteConfig.siteUrl}/#organization`,
    },
  };

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${siteConfig.siteUrl}/#organization`,
    name: "Lonside",
    legalName: siteConfig.legal.tradeName,
    alternateName: ["Lonside Studio", "lonside"],
    identifier: {
      "@type": "PropertyValue",
      propertyID: "SIRET",
      value: siteConfig.legal.siretCompact,
    },
    founder: {
      "@type": "Person",
      name: siteConfig.legal.founderName,
      jobTitle: "Founder & Senior Backend Engineer",
      url: `${siteConfig.siteUrl}/a-propos`,
    },
    url: `${siteConfig.siteUrl}/`,
    logo: {
      "@type": "ImageObject",
      url: `${siteConfig.siteUrl}/icon-192.png`,
      width: 192,
      height: 192,
    },
    image: `${siteConfig.siteUrl}/og?locale=${currentLocale}`,
    email: siteConfig.contactEmail,
    sameAs: sameAsProfiles,
    description: tMeta("description"),
    priceRange: `${prototypePrice.regularHt}€–${iaPrice.regularHt}€`,
    areaServed: ["FR", "EU"],
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.legal.streetAddress,
      postalCode: siteConfig.legal.postalCode,
      addressLocality: siteConfig.legal.addressLocality,
      addressRegion: siteConfig.legal.addressRegion,
      addressCountry: siteConfig.legal.addressCountry,
    },
    knowsAbout: [
      "Production Software Engineering",
      "No-Code & AI Prototype Hardening",
      "Enterprise AI & LLM Integration",
      "Prototype Security Audit",
      "Java & Kotlin",
      "Spring Boot",
      "Hexagonal Architecture",
      "TypeScript & Next.js",
      "PostgreSQL & Supabase Security",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: siteConfig.contactEmail,
      contactType: "customer service",
      availableLanguage: ["French", "English"],
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: tHome("diagnosticsCatalogName"),
      itemListElement: [
        {
          "@type": "Service",
          name: tPrototype("offerName"),
          description: prototypeMetaDescription,
          provider: { "@id": `${siteConfig.siteUrl}/#organization` },
          offers: {
            "@type": "Offer",
            price: String(prototypePrice.currentHt),
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            url:
              currentLocale === "en"
                ? `${siteConfig.siteUrl}/en/prototype`
                : `${siteConfig.siteUrl}/prototype`,
          },
        },
        {
          "@type": "Service",
          name: tIa("offerName"),
          description: iaMetaDescription,
          provider: { "@id": `${siteConfig.siteUrl}/#organization` },
          offers: {
            "@type": "Offer",
            price: String(iaPrice.currentHt),
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            url:
              currentLocale === "en"
                ? `${siteConfig.siteUrl}/en/ai`
                : `${siteConfig.siteUrl}/ia`,
          },
        },
      ],
    },
  };

  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: tMeta("defaultTitle"),
    description: tMeta("description"),
    isPartOf: {
      "@id": `${siteConfig.siteUrl}/#website`,
    },
    about: {
      "@id": `${siteConfig.siteUrl}/#organization`,
    },
    inLanguage: currentLocale === "en" ? "en-US" : "fr-FR",
  };

  const structuredData = [websiteJsonLd, organizationJsonLd, webPageJsonLd];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <Navbar />

      <main className="flex-1 flex flex-col bg-white text-black overflow-hidden">
        {/* ── HERO : PROMESSE + DEUX BOUTONS COURTS + SCHÉMA DÉMO → PROD ── */}
        <section className="relative bg-white pt-28 sm:pt-36 lg:pt-40 pb-10 sm:pb-14 px-5 sm:px-8 lg:px-12 overflow-hidden">
          <div className="max-w-5xl mx-auto w-full flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-black/[0.1] bg-zinc-50 text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-600 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-black" />
              <span>{tHero("eyebrow")}</span>
            </div>

            <h1 className="font-display uppercase text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] tracking-tight leading-[1.02] text-black font-normal max-w-4xl">
              {tHero("h1")}
            </h1>

            <p className="mt-5 sm:mt-7 max-w-3xl text-base sm:text-lg text-zinc-600 font-normal leading-relaxed">
              {tHero("subtitle")}
            </p>

            {/* Deux boutons courts au contraste monochrome distinct */}
            <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
              <TrackedLink
                href="/prototype"
                event="porte_prototype_clic"
                eventProperties={{ source: "home_hero" }}
                className="group w-full px-6 py-4 rounded-xl bg-black text-white border border-black font-mono text-xs uppercase tracking-[0.16em] hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 min-h-[52px]"
              >
                <span>{tHero("doorPrototype")}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </TrackedLink>

              <TrackedLink
                href="/ia"
                event="porte_ia_clic"
                eventProperties={{ source: "home_hero" }}
                className="group w-full px-6 py-4 rounded-xl bg-white text-black border border-black font-mono text-xs uppercase tracking-[0.16em] font-medium hover:bg-zinc-100 transition-colors flex items-center justify-center gap-2 min-h-[52px]"
              >
                <span>{tHero("doorIa")}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </TrackedLink>
            </div>

            {/* Schéma architectural visuel Démo → Production */}
            <div className="mt-12 sm:mt-16 w-full">
              <DemoToProdDiagram locale={currentLocale} />
            </div>
          </div>
        </section>

        {/* ── LES DEUX PORTES VISUELLES (MÊME POIDS) ── */}
        <section id="portes" className="pt-4 sm:pt-8 pb-16 sm:pb-24 px-5 sm:px-8 lg:px-12 bg-white">
          <Reveal className="max-w-5xl mx-auto space-y-10">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-black" />
                <span>{tHome("doorsLabel")}</span>
              </div>
              <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl tracking-tight text-black font-normal">
                {tHome("doorsTitle")}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Porte 01 : Prototype */}
              <TrackedLink
                href="/prototype"
                event="porte_prototype_clic"
                eventProperties={{ source: "home_doors" }}
                className="group rounded-2xl border border-black/[0.12] hover:border-black bg-white p-7 sm:p-8 flex flex-col justify-between gap-7 transition-colors duration-200"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
                      {tHome("doorPrototype.tag")}
                    </span>
                    <span className="font-mono text-xs text-black font-medium">
                      {tHome("doorPrototype.priceLine", {
                        price: prototypePriceFormatted,
                        days: prototypeDays,
                      })}
                    </span>
                  </div>

                  <div className="rounded-xl bg-zinc-50 border border-black/[0.06] px-4 py-3">
                    <DoorMiniSchematic
                      leftLabel={tHome("doorPrototype.svgLeft")}
                      middleLabel={tHome("doorPrototype.svgMid", { days: prototypeDays })}
                      rightLabel={tHome("doorPrototype.svgRight")}
                      dashedLeft
                    />
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-display uppercase text-2xl sm:text-3xl text-black tracking-tight font-normal">
                      {tHome("doorPrototype.title")}
                    </h3>
                    <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                      {tHome("doorPrototype.desc")}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-1">
                    {doorPrototypeBullets.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-sm text-zinc-800">
                        <Check className="w-3.5 h-3.5 text-black shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-black/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="font-mono text-[11px] text-zinc-500">
                    {tHome("doorPrototype.note")}
                  </span>
                  <span className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-black text-white group-hover:bg-zinc-800 font-mono text-xs uppercase tracking-[0.14em] transition-colors text-center sm:whitespace-nowrap min-h-[44px]">
                    <span>{tHome("doorPrototype.cta")}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </div>
              </TrackedLink>

              {/* Porte 02 : Projet IA */}
              <TrackedLink
                href="/ia"
                event="porte_ia_clic"
                eventProperties={{ source: "home_doors" }}
                className="group rounded-2xl border border-black/[0.12] hover:border-black bg-white p-7 sm:p-8 flex flex-col justify-between gap-7 transition-colors duration-200"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
                      {tHome("doorIa.tag")}
                    </span>
                    <span className="font-mono text-xs text-black font-medium">
                      {tHome("doorIa.priceLine", {
                        price: iaPriceFormatted,
                        days: iaDays,
                      })}
                    </span>
                  </div>

                  <div className="rounded-xl bg-zinc-50 border border-black/[0.06] px-4 py-3">
                    <DoorMiniSchematic
                      leftLabel={tHome("doorIa.svgLeft")}
                      middleLabel={tHome("doorIa.svgMid", { days: iaDays })}
                      rightLabel={tHome("doorIa.svgRight")}
                    />
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-display uppercase text-2xl sm:text-3xl text-black tracking-tight font-normal">
                      {tHome("doorIa.title")}
                    </h3>
                    <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                      {tHome("doorIa.desc")}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-1">
                    {doorIaBullets.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-sm text-zinc-800">
                        <Check className="w-3.5 h-3.5 text-black shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 border-t border-black/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="font-mono text-[11px] text-zinc-500">
                    {tHome("doorIa.note")}
                  </span>
                  <span className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-black text-white group-hover:bg-zinc-800 font-mono text-xs uppercase tracking-[0.14em] transition-colors text-center sm:whitespace-nowrap min-h-[44px]">
                    <span>{tHome("doorIa.cta")}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </div>
              </TrackedLink>
            </div>
          </Reveal>
        </section>

        {/* ── BANDE SOMBRE OBSIDIENNE : COMMENT ÇA SE PASSE ── */}
        <section
          id="methode"
          className="relative py-20 sm:py-28 px-5 sm:px-8 lg:px-12 bg-zinc-950 text-white scroll-mt-20 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          <Reveal className="max-w-5xl mx-auto space-y-12 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-400 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  <span>{tHome("howItWorksLabel")}</span>
                </div>
                <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white font-normal">
                  {tHome("howItWorksTitle")}
                </h2>
              </div>

              <Link
                href="/methode"
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-zinc-300 hover:text-white underline underline-offset-4 transition-colors min-h-[44px]"
              >
                <span>{tHome("methodLink")}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {steps.map((step, idx) => (
                <li
                  key={step.num}
                  className="relative p-6 sm:p-7 rounded-2xl border border-white/12 bg-white/[0.04] flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-2xl text-white font-medium tracking-tight">
                        {step.num}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-md bg-white/10 text-zinc-200 border border-white/10">
                        {step.artifact}
                      </span>
                    </div>
                    <h3 className="font-display uppercase text-2xl text-white tracking-tight font-normal leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{step.desc}</p>
                  </div>

                  <StepArtifactPreview stepNum={step.num} labels={stepPreviews} />

                  {idx < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-zinc-900 border border-white/25 items-center justify-center text-white"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </Reveal>
        </section>

        {/* ── PROJETS LONSIDE ── */}
        <section id="projets" className="py-16 sm:py-20 px-5 sm:px-8 lg:px-12 scroll-mt-20">
          <Reveal className="max-w-5xl mx-auto space-y-10 sm:space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  <span>{tHome("projectsLabel")}</span>
                </div>
                <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl tracking-tight text-black font-normal">
                  {tHome("projectsTitle")}
                </h2>
              </div>

              <Link
                href="/projets"
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-zinc-600 hover:text-black underline underline-offset-4 transition-colors min-h-[44px]"
              >
                <span>{tHome("allProjectsLink")}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredProjects.map((project, index) => (
                <Reveal key={project.slug} delayMs={index * 90} className="h-full">
                  <Link
                    href={{ pathname: "/projets/[slug]", params: { slug: project.slug } }}
                    className="group h-full rounded-2xl border border-black/[0.1] hover:border-black bg-white transition-colors duration-200 p-6 sm:p-7 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-zinc-500">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-500">
                          {tHome("lonsideProjectBadge")}
                        </span>
                      </div>
                      <h3 className="font-display uppercase text-2xl text-black tracking-tight font-normal">
                        {project.client}
                      </h3>
                      <p className="text-sm text-zinc-600 leading-relaxed">
                        {project.headline}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.14em] text-black group-hover:text-zinc-600 transition-colors pt-4 border-t border-black/[0.06]">
                      <span>{tHome("viewProject")}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </Reveal>
        </section>

        {/* ── BLOC ÉDITORIAL ATELIER + VISUEL NOIR & BLANC « LUMIÈRE DE CÔTÉ » ── */}
        <section className="pb-16 sm:pb-20 px-5 sm:px-8 lg:px-12">
          <Reveal className="max-w-5xl mx-auto rounded-2xl border border-black/[0.1] bg-zinc-50/60 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Visuel photographique monochrome haute horlogerie */}
            <div className="lg:col-span-6 bg-zinc-950 relative min-h-[240px] sm:min-h-[300px] lg:min-h-full">
              <Image
                src="/images/atelier-lumiere.jpg"
                alt={tHome("atelierImageAlt")}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <span className="absolute bottom-4 left-4 px-2.5 py-1 rounded bg-black/75 border border-white/15 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-200 select-none">
                {tHome("atelierCaption")}
              </span>
            </div>

            {/* Éditorial + 3 repères factuels */}
            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
                  {tHome("teamLabel")}
                </p>
                <p className="font-serif italic text-2xl sm:text-[1.7rem] text-black leading-snug">
                  « {tHome("teamText")} »
                </p>
                <ul className="space-y-2.5 pt-2 border-t border-black/[0.08]">
                  {atelierPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-zinc-700">
                      <Check className="w-4 h-4 text-black shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Link
                  href="/a-propos"
                  className="group inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-black/20 hover:border-black bg-white text-xs font-mono uppercase tracking-[0.16em] text-black transition-colors min-h-[44px]"
                >
                  <span>{tHome("aboutLink")}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ── CONTACT ── */}
        <Suspense fallback={<div className="h-96 bg-white" />}>
          <ContactSection offersConfig={offersConfig} />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}
