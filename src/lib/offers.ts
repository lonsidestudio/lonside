/**
 * Offres Lonside v2.0 — une seule offre par porte d'entrée : un diagnostic à prix fixe.
 * Les sprints et le suivi sont proposés après le diagnostic, dans un plan chiffré,
 * et ne figurent jamais dans une grille de prix sur le site.
 */

export const DIAGNOSTIC_KEYS = ['prototype', 'ia'] as const;
export type DiagnosticKey = (typeof DIAGNOSTIC_KEYS)[number];

/** Sujets acceptés par /contact?sujet=… (préremplissent le formulaire). */
export const CONTACT_SUBJECTS = ['diagnostic-prototype', 'diagnostic-ia', 'launch', 'embarque'] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export function isContactSubject(value: unknown): value is ContactSubject {
  return typeof value === 'string' && (CONTACT_SUBJECTS as readonly string[]).includes(value);
}

export interface DiagnosticOffer {
  key: DiagnosticKey;
  /** Route de la porte d'entrée (pathname next-intl). */
  route: '/prototype' | '/ia';
  /** Prix public, en euros hors taxes. */
  priceHt: number;
  /** Prix de lancement optionnel, en euros HT, actif seulement si son interrupteur l'est. */
  launchPriceHt?: number;
  /** Délai de réalisation, en jours ouvrés. */
  deliveryBusinessDays: number;
  /** Sujet prérempli dans /contact tant que la réservation en ligne n'existe pas. */
  contactSubject: Extract<ContactSubject, 'diagnostic-prototype' | 'diagnostic-ia'>;
}

export const DIAGNOSTICS: Record<DiagnosticKey, DiagnosticOffer> = {
  prototype: {
    key: 'prototype',
    route: '/prototype',
    priceHt: 890,
    launchPriceHt: 490,
    deliveryBusinessDays: 3,
    contactSubject: 'diagnostic-prototype',
  },
  ia: {
    key: 'ia',
    route: '/ia',
    priceHt: 2900,
    deliveryBusinessDays: 5,
    contactSubject: 'diagnostic-ia',
  },
};

/**
 * Prix de lancement du Diagnostic prototype (490 € HT au lieu de 890 € HT).
 * Activé uniquement par NEXT_PUBLIC_DIAGNOSTIC_PROTOTYPE_LAUNCH_PRICE=true (lu au build).
 */
export function isPrototypeLaunchPriceActive(): boolean {
  return process.env.NEXT_PUBLIC_DIAGNOSTIC_PROTOTYPE_LAUNCH_PRICE === 'true';
}

export interface DiagnosticPrice {
  /** Prix facturé aujourd'hui, en euros HT. */
  currentHt: number;
  /** Prix public habituel, en euros HT. */
  regularHt: number;
  /** Vrai si un prix de lancement remplace le prix public. */
  isLaunchPrice: boolean;
}

export function getDiagnosticPrice(key: DiagnosticKey): DiagnosticPrice {
  const offer = DIAGNOSTICS[key];
  const launchActive =
    key === 'prototype' && offer.launchPriceHt !== undefined && isPrototypeLaunchPriceActive();
  return {
    currentHt: launchActive ? offer.launchPriceHt! : offer.priceHt,
    regularHt: offer.priceHt,
    isLaunchPrice: launchActive,
  };
}

/** Formate un montant en euros sans décimales (« 2 900 € » en FR, « €2,900 » en EN). */
export function formatEuros(amount: number, locale: string): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
