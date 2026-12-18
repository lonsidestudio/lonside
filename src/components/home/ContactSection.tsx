'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowUpRight, Calendar, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import MonochromeSelect, { type MonochromeSelectOption } from '@/components/ui/MonochromeSelect';
import Reveal from '@/components/ui/Reveal';
import {
  DEFAULT_OFFERS_CONFIG,
  formatEuros,
  getDiagnosticPrice,
  isContactSubject,
  type ContactSubject,
  type OffersConfig,
} from '@/lib/offers';
import { captureLeadEvent } from '@/lib/posthog';
import { siteConfig } from '@/lib/site-config';

type FormSubject = ContactSubject | 'general';

interface ContactSectionProps {
  offersConfig?: OffersConfig;
}

export default function ContactSection({ offersConfig = DEFAULT_OFFERS_CONFIG }: ContactSectionProps) {
  const searchParams = useSearchParams();
  const rawSubject = searchParams.get('sujet');
  const initialSubject: FormSubject = isContactSubject(rawSubject) ? rawSubject : 'general';

  const locale = useLocale();
  const t = useTranslations('contact');
  const [subject, setSubject] = useState<FormSubject>(initialSubject);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [contextLink, setContextLink] = useState('');
  const [message, setMessage] = useState('');
  const [gdprConsent, setGdprConsent] = useState(false);
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const prototypePrice = formatEuros(getDiagnosticPrice('prototype', offersConfig).currentHt, locale);
  const iaPrice = formatEuros(getDiagnosticPrice('ia', offersConfig).currentHt, locale);
  const prototypeDays = offersConfig.diagnosticPrototype.deliveryBusinessDays;
  const iaDays = offersConfig.diagnosticIa.deliveryBusinessDays;

  const subjectOptions: ReadonlyArray<MonochromeSelectOption<FormSubject>> = [
    {
      value: 'diagnostic-prototype',
      label: t('subjects.diagnostic-prototype', { price: prototypePrice }),
      meta: t('subjectDays', { days: prototypeDays }),
    },
    {
      value: 'diagnostic-ia',
      label: t('subjects.diagnostic-ia', { price: iaPrice }),
      meta: t('subjectDays', { days: iaDays }),
    },
    { value: 'launch', label: t('subjects.launch') },
    { value: 'embarque', label: t('subjects.embarque') },
    { value: 'general', label: t('subjects.general') },
  ];

  const getSubjectLabel = (value: FormSubject): string => {
    if (value === 'diagnostic-prototype') return t('subjects.diagnostic-prototype', { price: prototypePrice });
    if (value === 'diagnostic-ia') return t('subjects.diagnostic-ia', { price: iaPrice });
    return t(`subjects.${value}`);
  };

  const getSubjectHint = (value: FormSubject): string => {
    if (value === 'diagnostic-prototype') {
      return t('subjectHints.diagnostic-prototype', { price: prototypePrice, days: prototypeDays });
    }
    if (value === 'diagnostic-ia') {
      return t('subjectHints.diagnostic-ia', { price: iaPrice, days: iaDays });
    }
    return t(`subjectHints.${value}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMessage(t('form.validationError'));
      return;
    }
    if (!gdprConsent) {
      setErrorMessage(t('form.gdprError'));
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      const subjectLabel = getSubjectLabel(subject);
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          contextLink: contextLink.trim(),
          subject: subjectLabel,
          message: message.trim(),
          gdprConsent: true,
          _trap: trap,
        }),
      });

      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(json.error || t('form.networkError', { email: siteConfig.contactEmail }));
      }

      setStatus('success');
      captureLeadEvent('contact_envoye', { sujet: subject });
      setName('');
      setEmail('');
      setCompany('');
      setContextLink('');
      setMessage('');
      setGdprConsent(false);
    } catch (err: unknown) {
      const reason = err instanceof Error ? err.message : 'unknown';
      setStatus('error');
      setErrorMessage(
        err instanceof Error ? err.message : t('form.networkError', { email: siteConfig.contactEmail })
      );
      captureLeadEvent('contact_form_failed', { reason });
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-white scroll-mt-20 py-14 sm:py-20"
    >
      <Reveal className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Colonne gauche : titre + rendez-vous 15 min Cal.com */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-black" />
                <span>{t('label')}</span>
              </div>
              <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl tracking-tight text-black leading-[1.06] font-normal">
                {t('title')}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                {t('description')}
              </p>
            </div>

            <div className="rounded-2xl bg-zinc-950 text-white border border-black p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2.5 text-white">
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-display uppercase text-xl tracking-tight font-normal">
                  {t('scopingCall.title')}
                </span>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">{t('scopingCall.desc')}</p>
              <a
                href={siteConfig.calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white text-black font-mono text-xs uppercase tracking-[0.15em] hover:bg-zinc-200 transition-colors min-h-[48px] font-semibold"
              >
                <span>{t('scopingCall.cta')}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
            </div>

            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="inline-flex items-center gap-2 font-mono text-xs text-zinc-600 hover:text-black transition-colors min-h-[44px]"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{siteConfig.contactEmail}</span>
            </a>
          </div>

          {/* Colonne droite : formulaire unique prérempli par ?sujet= */}
          <div className="lg:col-span-7">
            {status === 'success' ? (
              <div className="rounded-2xl border border-black/[0.1] bg-zinc-50/50 p-8 sm:p-10 space-y-5 animate-[contentSwap_260ms_cubic-bezier(0.22,1,0.36,1)]">
                <CheckCircle2 className="w-8 h-8 text-black" aria-hidden="true" />
                <h3 className="font-display uppercase text-2xl sm:text-3xl text-black font-normal">
                  {t('form.sentTitle')}
                </h3>
                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                  {t('form.sentDesc')}
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="inline-flex items-center px-5 py-3 rounded-xl border border-black/[0.15] hover:border-black text-xs font-mono uppercase tracking-[0.14em] text-black transition-colors min-h-[44px] cursor-pointer"
                >
                  {t('form.sendAnother')}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-black/[0.1] bg-white p-6 sm:p-8 space-y-5"
                noValidate
              >
                <input
                  type="text"
                  name="_trap"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="space-y-2">
                  <label
                    id="contact-subject-label"
                    htmlFor="contact-subject"
                    className="block text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-600"
                  >
                    {t('form.subjectLabel')}
                  </label>
                  <MonochromeSelect
                    id="contact-subject"
                    labelId="contact-subject-label"
                    value={subject}
                    options={subjectOptions}
                    onChange={setSubject}
                  />
                  <p
                    key={subject}
                    className="text-xs font-mono text-zinc-500 leading-relaxed pt-0.5 animate-[contentSwap_220ms_cubic-bezier(0.22,1,0.36,1)]"
                  >
                    {getSubjectHint(subject)}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-600"
                    >
                      {t('form.nameLabel')}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('form.namePlaceholder')}
                      className="w-full px-4 py-3 rounded-xl border border-black/[0.14] bg-white text-sm text-black placeholder:text-zinc-400 focus:outline-none focus:border-black min-h-[46px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-600"
                    >
                      {t('form.emailLabel')}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('form.emailPlaceholder')}
                      className="w-full px-4 py-3 rounded-xl border border-black/[0.14] bg-white text-sm text-black placeholder:text-zinc-400 focus:outline-none focus:border-black min-h-[46px]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-company"
                    className="block text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-600"
                  >
                    {t('form.companyLabel')}
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={t('form.companyPlaceholder')}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.14] bg-white text-sm text-black placeholder:text-zinc-400 focus:outline-none focus:border-black min-h-[46px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-context"
                    className="block text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-600"
                  >
                    {t('form.contextLabel')}
                  </label>
                  <input
                    id="contact-context"
                    type="text"
                    value={contextLink}
                    onChange={(e) => setContextLink(e.target.value)}
                    placeholder={t('form.contextPlaceholder')}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.14] bg-white text-sm text-black placeholder:text-zinc-400 focus:outline-none focus:border-black min-h-[46px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-600"
                  >
                    {t('form.messageLabel')}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t('form.messagePlaceholder')}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.14] bg-white text-sm text-black placeholder:text-zinc-400 focus:outline-none focus:border-black resize-y"
                  />
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <input
                    id="contact-gdpr"
                    type="checkbox"
                    required
                    checked={gdprConsent}
                    onChange={(e) => setGdprConsent(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-black/30 accent-black cursor-pointer shrink-0"
                  />
                  <label htmlFor="contact-gdpr" className="text-xs text-zinc-600 leading-relaxed cursor-pointer">
                    {t('form.gdprLabel')}{' '}
                    <Link
                      href="/legal/politique-confidentialite"
                      className="text-black underline underline-offset-2 hover:text-zinc-600"
                    >
                      {t('form.privacyLink')}
                    </Link>
                    .
                  </label>
                </div>

                {errorMessage && (
                  <p role="alert" className="text-xs font-mono text-black bg-zinc-100 border border-black/15 rounded-xl px-4 py-3">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="group w-full inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-black text-white font-mono text-xs uppercase tracking-[0.16em] hover:bg-zinc-800 disabled:opacity-60 transition-colors min-h-[48px] cursor-pointer"
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{t('form.submitting')}</span>
                    </>
                  ) : (
                    <>
                      <span>{t('form.submit')}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
