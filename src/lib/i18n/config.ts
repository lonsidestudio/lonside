export const locales = ['fr', 'en'] as const;
export type Locale = typeof locales[number];
export const defaultLocale: Locale = 'fr';

export const pathnames = {
  '/': '/',
  '/prototype': {
    fr: '/prototype',
    en: '/prototype'
  },
  '/ia': {
    fr: '/ia',
    en: '/ai'
  },
  '/a-propos': {
    fr: '/a-propos',
    en: '/about'
  },
  '/lille': {
    fr: '/lille',
    en: '/lille'
  },
  '/projets': {
    fr: '/projets',
    en: '/projects'
  },
  '/projets/[slug]': {
    fr: '/projets/[slug]',
    en: '/projects/[slug]'
  },
  '/methode': {
    fr: '/methode',
    en: '/method'
  },
  '/legal/mentions-legales': {
    fr: '/legal/mentions-legales',
    en: '/legal/legal-notice'
  },
  '/legal/politique-confidentialite': {
    fr: '/legal/politique-confidentialite',
    en: '/legal/privacy-policy'
  },
  '/legal/cgv': {
    fr: '/legal/cgv',
    en: '/legal/terms-of-sale'
  },
  '/legal/cookies': {
    fr: '/legal/cookies',
    en: '/legal/cookie-policy'
  }
} as const;

