import type { ReactNode } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import TrackedLink from '@/components/analytics/TrackedLink';
import TrackedExternalLink from '@/components/analytics/TrackedExternalLink';
import DiagnosticFaq, { type DiagnosticFaqItem } from '@/components/diagnostic/DiagnosticFaq';
import Reveal from '@/components/ui/Reveal';
import { Link } from '@/lib/i18n/navigation';
import {
  DEFAULT_OFFERS_CONFIG,
  formatEuros,
  getDiagnosticPrice,
  getDiagnosticStripeLink,
  getDiagnosticsFromConfig,
  type ContactSubject,
  type DiagnosticKey,
  type OffersConfig,
} from '@/lib/offers';
import type { LeadEvent } from '@/lib/posthog';

export interface DiagnosticPageCopy {
  eyebrow: string;
  h1: string;
  forWhomLabel: string;
  forWhom: string;
  problemsLabel: string;
  problemsTitle: string;
  problems: string[];
  offerLabel: string;
  offerName: string;
  launchPriceBadge: string;
  priceSuffix: string;
  deliveryLabel: string;
  deliveryValue: string;
  deliverablesLabel: string;
  deliverables: string[];
  priceNote: string;
  cta: string;
  faqLabel: string;
  faqTitle: string;
  faq: DiagnosticFaqItem[];
  fallbackPrompt: string;
  fallbackLinkText: string;
}

interface DiagnosticPageViewProps {
  diagnosticKey: DiagnosticKey;
  locale: 'fr' | 'en';
  copy: DiagnosticPageCopy;
  reserveEvent: Extract<LeadEvent, 'diagnostic_prototype_reserver' | 'diagnostic_ia_reserver'>;
  fallbackSubject: Extract<ContactSubject, 'launch' | 'embarque'>;
  structuredData: object[];
  diagram?: ReactNode;
  offersConfig?: OffersConfig;
}

export default function DiagnosticPageView({
  diagnosticKey,
  locale,
  copy,
  reserveEvent,
  fallbackSubject,
  structuredData,
  diagram,
  offersConfig = DEFAULT_OFFERS_CONFIG,
}: DiagnosticPageViewProps) {
  const offer = getDiagnosticsFromConfig(offersConfig)[diagnosticKey];
  const price = getDiagnosticPrice(diagnosticKey, offersConfig);
  const stripeLink = getDiagnosticStripeLink(diagnosticKey, offersConfig);
  const currentPriceFormatted = formatEuros(price.currentHt, locale);
  const regularPriceFormatted = formatEuros(price.regularHt, locale);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Navbar />
      <main className="flex-1 bg-white text-black pt-28 sm:pt-36 pb-20 sm:pb-28">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 space-y-14 sm:space-y-20">
          {/* En-tête */}
          <header className="space-y-8">
            <div className="space-y-5 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-black" />
                <span>{copy.eyebrow}</span>
              </div>
              <h1 className="font-display uppercase text-3xl sm:text-5xl lg:text-[3.5rem] tracking-tight leading-[1.03] text-black font-normal">
                {copy.h1}
              </h1>
            </div>

            <div className="rounded-xl border border-black/[0.08] bg-zinc-50/50 p-5 sm:p-6 space-y-2 max-w-3xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500">
                {copy.forWhomLabel}
              </p>
              <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                {copy.forWhom}
              </p>
            </div>
          </header>

          {/* Schéma technique visuel */}
          {diagram}

          {/* Problèmes fréquents */}
          <Reveal>
            <section className="space-y-8" aria-labelledby="diagnostic-problems-heading">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  <span>{copy.problemsLabel}</span>
                </div>
                <h2
                  id="diagnostic-problems-heading"
                  className="font-display uppercase text-2xl sm:text-4xl tracking-tight text-black font-normal"
                >
                  {copy.problemsTitle}
                </h2>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {copy.problems.map((problem, idx) => (
                  <li
                    key={problem}
                    className="p-5 sm:p-6 rounded-xl border border-black/[0.08] bg-zinc-50/30 flex flex-col justify-between gap-3"
                  >
                    <span className="font-mono text-xs text-zinc-500">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm sm:text-base text-black font-medium leading-snug">
                      {problem}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>

          {/* Offre unique : Diagnostic (carte obsidienne à fort contraste) */}
          <Reveal>
            <section aria-labelledby="diagnostic-offer-heading">
            <div className="rounded-2xl bg-zinc-950 text-white border border-black p-7 sm:p-10 lg:p-12 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-white/15 pb-8">
                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-400">
                    {copy.offerLabel}
                  </p>
                  <h2
                    id="diagnostic-offer-heading"
                    className="font-display uppercase text-3xl sm:text-4xl tracking-tight text-white font-normal"
                  >
                    {copy.offerName}
                  </h2>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  {price.isLaunchPrice && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-white/25 bg-white/10 text-[11px] font-mono uppercase tracking-[0.14em] text-white">
                      {copy.launchPriceBadge}
                    </span>
                  )}
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-3xl sm:text-4xl font-medium text-white tracking-tight">
                      {currentPriceFormatted} {copy.priceSuffix}
                    </span>
                    {price.isLaunchPrice && (
                      <span className="font-mono text-base text-zinc-400 line-through">
                        {regularPriceFormatted} {copy.priceSuffix}
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-300">
                    {copy.deliveryLabel} : {copy.deliveryValue}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-400">
                  {copy.deliverablesLabel}
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {copy.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-zinc-200">
                      <span
                        aria-hidden="true"
                        className="mt-1 w-4 h-4 rounded-full bg-white text-black flex items-center justify-center shrink-0"
                      >
                        <Check className="w-2.5 h-2.5" />
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <p className="text-sm text-zinc-300 leading-relaxed max-w-xl">
                  {copy.priceNote}
                </p>
                {stripeLink ? (
                  <TrackedExternalLink
                    href={stripeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    event={reserveEvent}
                    eventProperties={{ diagnostic: diagnosticKey, price_ht: String(price.currentHt), mode: 'stripe_link' }}
                    className="group w-full md:w-auto inline-flex items-center justify-center gap-2.5 px-5 sm:px-7 py-4 rounded-xl bg-white text-black font-mono text-xs uppercase tracking-[0.14em] hover:bg-zinc-200 transition-colors min-h-[48px] text-center sm:whitespace-nowrap shrink-0 font-semibold"
                  >
                    <span>{copy.cta}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </TrackedExternalLink>
                ) : (
                  <TrackedLink
                    href={{ pathname: '/', query: { sujet: offer.contactSubject }, hash: 'contact' }}
                    event={reserveEvent}
                    eventProperties={{ diagnostic: diagnosticKey, price_ht: String(price.currentHt), mode: 'contact' }}
                    className="group w-full md:w-auto inline-flex items-center justify-center gap-2.5 px-5 sm:px-7 py-4 rounded-xl bg-white text-black font-mono text-xs uppercase tracking-[0.14em] hover:bg-zinc-200 transition-colors min-h-[48px] text-center sm:whitespace-nowrap shrink-0 font-semibold"
                  >
                    <span>{copy.cta}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </TrackedLink>
                )}
              </div>
            </div>
            </section>
          </Reveal>

          {/* FAQ courte */}
          <Reveal>
            <DiagnosticFaq label={copy.faqLabel} title={copy.faqTitle} items={copy.faq} />
          </Reveal>

          {/* Ligne discrète en bas de page */}
          <div className="border-t border-black/[0.08] pt-8 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
            <span>{copy.fallbackPrompt}</span>
            <Link
              href={{ pathname: '/', query: { sujet: fallbackSubject }, hash: 'contact' }}
              className="text-black underline underline-offset-4 hover:text-zinc-600 transition-colors inline-flex items-center gap-1 min-h-[44px] font-medium"
            >
              <span>{copy.fallbackLinkText}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
