/**
 * Interrupteurs de contenu, lus au build. Tous désactivés par défaut.
 * Ils se règlent dans Vercel (ou .env.local) : voir .env.example.
 */
export const featureFlags = {
  /**
   * Page /lille : préparée mais non publiée tant que la décision sur l'implantation
   * (Bouliac / Bordeaux / Lille) n'est pas prise.
   */
  lillePage: process.env.NEXT_PUBLIC_ENABLE_LILLE_PAGE === 'true',
  /**
   * Engagements contractuels (pénalités de retard, garantie corrective 30 jours, SLA).
   * Masqués tant qu'ils ne sont pas validés par la CAE qui porte l'activité.
   */
  engagements: process.env.NEXT_PUBLIC_SHOW_ENGAGEMENTS === 'true',
} as const;
