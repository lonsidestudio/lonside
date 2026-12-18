/**
 * Offres Lonside v2.0 — une seule offre par porte d'entrée : un diagnostic à prix fixe.
 * Les tarifs, délais et liens Stripe sont administrables depuis Keystatic
 * (`content/offers/config.yaml`) avec valeurs de repli sûres ci-dessous.
 * Les sprints et le suivi sont proposés après le diagnostic, dans un plan chiffré,
 * et ne figurent jamais dans une grille de prix publique sur le site.
 */

export const DIAGNOSTIC_KEYS = ['prototype', 'ia'] as const;
export type DiagnosticKey = (typeof DIAGNOSTIC_KEYS)[number];

/** Sujets acceptés par /?sujet=…#contact (préremplissent le formulaire). */
export const CONTACT_SUBJECTS = ['diagnostic-prototype', 'diagnostic-ia', 'launch', 'embarque'] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export function isContactSubject(value: unknown): value is ContactSubject {
  return typeof value === 'string' && (CONTACT_SUBJECTS as readonly string[]).includes(value);
}

export interface OffersConfig {
  diagnosticPrototype: {
    priceHt: number;
    launchPriceHt: number | null;
    launchPriceActive: boolean;
    deliveryBusinessDays: number;
    stripePaymentLink: string;
  };
  diagnosticIa: {
    priceHt: number;
    deliveryBusinessDays: number;
    stripePaymentLink: string;
  };
  sprintProduction: {
    startingPriceHt: number;
    deliveryBusinessDays: number;
  };
  sprintIa: {
    startingPriceHt: number;
    deliveryBusinessDays: number;
  };
  followUp: {
    maintenanceMonthlyHt: number;
    retainerMonthlyHt: number;
  };
}

export const DEFAULT_OFFERS_CONFIG: OffersConfig = {
  diagnosticPrototype: {
    priceHt: 1290,
    launchPriceHt: 490,
    launchPriceActive: false,
    deliveryBusinessDays: 3,
    stripePaymentLink: '',
  },
  diagnosticIa: {
    priceHt: 4900,
    deliveryBusinessDays: 5,
    stripePaymentLink: '',
  },
  sprintProduction: {
    startingPriceHt: 7900,
    deliveryBusinessDays: 10,
  },
  sprintIa: {
    startingPriceHt: 14900,
    deliveryBusinessDays: 20,
  },
  followUp: {
    maintenanceMonthlyHt: 190,
    retainerMonthlyHt: 1900,
  },
};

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
  /** Sujet prérempli dans /#contact tant que la réservation en ligne n'existe pas. */
  contactSubject: Extract<ContactSubject, 'diagnostic-prototype' | 'diagnostic-ia'>;
}

export function getDiagnosticsFromConfig(
  config: OffersConfig = DEFAULT_OFFERS_CONFIG
): Record<DiagnosticKey, DiagnosticOffer> {
  return {
    prototype: {
      key: 'prototype',
      route: '/prototype',
      priceHt: config.diagnosticPrototype.priceHt,
      launchPriceHt: config.diagnosticPrototype.launchPriceHt ?? undefined,
      deliveryBusinessDays: config.diagnosticPrototype.deliveryBusinessDays,
      contactSubject: 'diagnostic-prototype',
    },
    ia: {
      key: 'ia',
      route: '/ia',
      priceHt: config.diagnosticIa.priceHt,
      deliveryBusinessDays: config.diagnosticIa.deliveryBusinessDays,
      contactSubject: 'diagnostic-ia',
    },
  };
}

export const DIAGNOSTICS: Record<DiagnosticKey, DiagnosticOffer> = getDiagnosticsFromConfig(DEFAULT_OFFERS_CONFIG);

/**
 * Prix de lancement du Diagnostic prototype (490 € HT au lieu de 1 290 € HT par défaut).
 * Activé par NEXT_PUBLIC_DIAGNOSTIC_PROTOTYPE_LAUNCH_PRICE=true ou depuis Keystatic.
 */
export function isPrototypeLaunchPriceActive(config?: OffersConfig): boolean {
  if (process.env.NEXT_PUBLIC_DIAGNOSTIC_PROTOTYPE_LAUNCH_PRICE === 'true') return true;
  if (process.env.NEXT_PUBLIC_DIAGNOSTIC_PROTOTYPE_LAUNCH_PRICE === 'false') return false;
  return Boolean(config?.diagnosticPrototype.launchPriceActive);
}

export interface DiagnosticPrice {
  /** Prix facturé aujourd'hui, en euros HT. */
  currentHt: number;
  /** Prix public habituel, en euros HT. */
  regularHt: number;
  /** Vrai si un prix de lancement remplace le prix public. */
  isLaunchPrice: boolean;
}

export function getDiagnosticPrice(
  key: DiagnosticKey,
  config: OffersConfig = DEFAULT_OFFERS_CONFIG
): DiagnosticPrice {
  const offer = getDiagnosticsFromConfig(config)[key];
  const launchActive =
    key === 'prototype' && offer.launchPriceHt !== undefined && isPrototypeLaunchPriceActive(config);
  return {
    currentHt: launchActive ? offer.launchPriceHt! : offer.priceHt,
    regularHt: offer.priceHt,
    isLaunchPrice: launchActive,
  };
}

function normalizeHttpsUrl(raw: string | undefined | null): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Lien de paiement Stripe optionnel (Payment Link) par diagnostic.
 * Lit d'abord la variable d'environnement dédiée, puis le champ Keystatic.
 * Renvoie null tant qu'il n'est pas configuré : le bouton bascule sur /?sujet=…#contact.
 */
export function getDiagnosticStripeLink(
  key: DiagnosticKey,
  config?: OffersConfig
): string | null {
  const envRaw =
    key === 'prototype'
      ? process.env.NEXT_PUBLIC_STRIPE_LINK_PROTOTYPE
      : process.env.NEXT_PUBLIC_STRIPE_LINK_IA;
  const fromEnv = normalizeHttpsUrl(envRaw);
  if (fromEnv) return fromEnv;

  const cmsRaw =
    key === 'prototype'
      ? config?.diagnosticPrototype.stripePaymentLink
      : config?.diagnosticIa.stripePaymentLink;
  return normalizeHttpsUrl(cmsRaw);
}

/** Formate un montant en euros sans décimales (« 4 900 € » en FR, « €4,900 » en EN). */
export function formatEuros(amount: number, locale: string): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
