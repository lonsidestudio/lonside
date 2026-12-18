import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../../keystatic.config';
import { DEFAULT_OFFERS_CONFIG, type OffersConfig } from '@/lib/offers';

export const reader = createReader(process.cwd(), keystaticConfig);

export type Locale = 'fr' | 'en';

export interface LocalizedProject {
  slug: string;
  client: string;
  industry: string;
  headline: string;
  challenge: string;
  solution: string;
  clientFeedback: string;
  isProprietary: boolean;
  studioNote: string;
  clientNeeds: Array<{ title: string; desc: string }>;
  constraints: Array<{ title: string; badge: string; risk: string; resolution: string }>;
  architectureSummary: string;
  services: readonly string[];
  techStack: readonly string[];
  metrics: Array<{ label: string; value: string; delta: string }>;
  process: Array<{ day: string; actor: string; action: string }>;
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialRole: string;
  deliveryDays: number;
  coverColor: string;
  liveUrl: string;
  youtubeVideoId: string;
  youtubeTitle: string;
  youtubeDuration: string;
  storyLeadQuote: string;
  storyOpening: string;
  beforeAfter: Array<{ dimension: string; before: string; after: string }>;
  storyTurningPoint: string;
  storyWalkthrough: string;
  storyOutcome: string;
  productRoles: Array<{ role: string; accessLevel: string; workflow: string }>;
  productModules: Array<{ tag: string; title: string; behavior: string; businessRule: string }>;
  screenshots: Array<{ src: string; alt: string; caption: string }>;
  productFaq: Array<{ question: string; answer: string }>;
  seoTitle: string;
  seoDescription: string;
}

/**
 * Récupère tous les projets du portfolio traduits pour la locale donnée
 */
export async function getPortfolioProjects(locale: Locale = 'fr'): Promise<LocalizedProject[]> {
  const slugs = await reader.collections.portfolio.list();
  const rawProjects = await Promise.all(
    slugs.map(async (slug) => {
      const data = await reader.collections.portfolio.read(slug);
      return data ? { slug, data } : null;
    })
  );

  const isEn = locale === 'en';

  return rawProjects
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .map(({ slug, data }) => ({
      slug,
      client: data.client || slug,
      industry: (isEn ? data.industryEn : data.industryFr) || data.industryFr || '',
      headline: (isEn ? data.headlineEn : data.headlineFr) || data.headlineFr || '',
      challenge: (isEn ? data.challengeEn : data.challengeFr) || data.challengeFr || '',
      solution: (isEn ? data.solutionEn : data.solutionFr) || data.solutionFr || '',
      clientFeedback: (isEn ? data.clientFeedbackEn : data.clientFeedbackFr) || data.clientFeedbackFr || '',
      isProprietary: Boolean(data.isProprietary),
      studioNote: (isEn ? data.studioNoteEn : data.studioNoteFr) || data.studioNoteFr || '',
      clientNeeds: (data.clientNeeds || []).map((need) => ({
        title: (isEn ? need.titleEn : need.titleFr) || need.titleFr || '',
        desc: (isEn ? need.descEn : need.descFr) || need.descFr || '',
      })),
      constraints: (data.constraints || []).map((c) => ({
        title: (isEn ? c.titleEn : c.titleFr) || c.titleFr || '',
        badge: (isEn ? c.badgeEn : c.badgeFr) || c.badgeFr || '',
        risk: (isEn ? c.riskEn : c.riskFr) || c.riskFr || '',
        resolution: (isEn ? c.resolutionEn : c.resolutionFr) || c.resolutionFr || '',
      })),
      architectureSummary:
        (isEn ? data.architectureSummaryEn : data.architectureSummaryFr) || data.architectureSummaryFr || '',
      services: data.services || [],
      techStack: data.techStack || [],
      metrics: (data.metrics || []).map((m) => ({
        label: (isEn ? m.labelEn : m.labelFr) || m.labelFr || '',
        value: (isEn ? m.valueEn : m.valueFr) || m.valueFr || '',
        delta: (isEn ? m.deltaEn : m.deltaFr) || m.deltaFr || '',
      })),
      process: (data.process || []).map((p) => ({
        day: (isEn ? p.dayEn : p.dayFr) || p.dayFr || '',
        actor: (isEn ? p.actorEn : p.actorFr) || p.actorFr || '',
        action: (isEn ? p.actionEn : p.actionFr) || p.actionFr || '',
      })),
      testimonialQuote:
        (isEn ? data.testimonialQuoteEn : data.testimonialQuoteFr) || data.testimonialQuoteFr || '',
      testimonialAuthor: data.testimonialAuthor || '',
      testimonialRole:
        (isEn ? data.testimonialRoleEn : data.testimonialRoleFr) || data.testimonialRoleFr || '',
      deliveryDays: Number(data.deliveryDays) || 14,
      coverColor: data.coverColor || '#0a0a0a',
      liveUrl: data.liveUrl || '',
      youtubeVideoId: (data.youtubeVideoId || '').trim(),
      youtubeTitle: (isEn ? data.youtubeTitleEn : data.youtubeTitleFr) || data.youtubeTitleFr || '',
      youtubeDuration: (data.youtubeDuration || '').trim(),
      storyLeadQuote: (isEn ? data.storyLeadQuoteEn : data.storyLeadQuoteFr) || data.storyLeadQuoteFr || '',
      storyOpening: (isEn ? data.storyOpeningEn : data.storyOpeningFr) || data.storyOpeningFr || '',
      beforeAfter: (data.beforeAfter || []).map((row) => ({
        dimension: (isEn ? row.dimensionEn : row.dimensionFr) || row.dimensionFr || '',
        before: (isEn ? row.beforeEn : row.beforeFr) || row.beforeFr || '',
        after: (isEn ? row.afterEn : row.afterFr) || row.afterFr || '',
      })),
      storyTurningPoint: (isEn ? data.storyTurningPointEn : data.storyTurningPointFr) || data.storyTurningPointFr || '',
      storyWalkthrough: (isEn ? data.storyWalkthroughEn : data.storyWalkthroughFr) || data.storyWalkthroughFr || '',
      storyOutcome: (isEn ? data.storyOutcomeEn : data.storyOutcomeFr) || data.storyOutcomeFr || '',
      productRoles: (data.productRoles || []).map((item) => ({
        role: (isEn ? item.roleEn : item.roleFr) || item.roleFr || '',
        accessLevel: (isEn ? item.accessLevelEn : item.accessLevelFr) || item.accessLevelFr || '',
        workflow: (isEn ? item.workflowEn : item.workflowFr) || item.workflowFr || '',
      })),
      productModules: (data.productModules || []).map((item) => ({
        tag: (isEn ? item.tagEn : item.tagFr) || item.tagFr || '',
        title: (isEn ? item.titleEn : item.titleFr) || item.titleFr || '',
        behavior: (isEn ? item.behaviorEn : item.behaviorFr) || item.behaviorFr || '',
        businessRule: (isEn ? item.businessRuleEn : item.businessRuleFr) || item.businessRuleFr || '',
      })),
      screenshots: (data.screenshots || [])
        .filter((s) => Boolean(s.src))
        .map((s) => ({
          src: s.src,
          alt: (isEn ? s.altEn : s.altFr) || s.altFr || '',
          caption: (isEn ? s.captionEn : s.captionFr) || s.captionFr || '',
        })),
      productFaq: (data.productFaq || []).map((f) => ({
        question: (isEn ? f.questionEn : f.questionFr) || f.questionFr || '',
        answer: (isEn ? f.answerEn : f.answerFr) || f.answerFr || '',
      })),
      seoTitle: (isEn ? data.seoTitleEn : data.seoTitleFr) || data.seoTitleFr || '',
      seoDescription: (isEn ? data.seoDescriptionEn : data.seoDescriptionFr) || data.seoDescriptionFr || '',
    }));
}

/**
 * Récupère un projet spécifique par son slug
 */
export async function getProjectBySlug(
  slug: string,
  locale: Locale = 'fr'
): Promise<LocalizedProject | null> {
  const projects = await getPortfolioProjects(locale);
  return projects.find((p) => p.slug === slug) || null;
}

/**
 * Récupère un document légal
 */
export async function getLegalDocument(
  kind: 'mentionsLegales' | 'politiqueConfidentialite' | 'cgv' | 'cookies',
  locale: Locale = 'fr'
) {
  const data = await reader.singletons[kind].read();
  if (!data) return null;

  const isEn = locale === 'en';
  return {
    title: (isEn ? data.titleEn : data.titleFr) || data.titleFr,
    sections: isEn ? data.sectionsEn : data.sectionsFr,
  };
}

/**
 * Récupère la configuration tarifaire des diagnostics, sprints et suivis depuis Keystatic
 * (`content/offers/config.yaml`) avec repli sûr vers DEFAULT_OFFERS_CONFIG.
 */
export async function getOffersConfig(): Promise<OffersConfig> {
  try {
    const data = await reader.singletons.offersConfig.read();
    if (!data) return DEFAULT_OFFERS_CONFIG;

    return {
      diagnosticPrototype: {
        priceHt:
          typeof data.diagnosticPrototype?.priceHt === 'number'
            ? data.diagnosticPrototype.priceHt
            : DEFAULT_OFFERS_CONFIG.diagnosticPrototype.priceHt,
        launchPriceHt:
          typeof data.diagnosticPrototype?.launchPriceHt === 'number'
            ? data.diagnosticPrototype.launchPriceHt
            : DEFAULT_OFFERS_CONFIG.diagnosticPrototype.launchPriceHt,
        launchPriceActive: Boolean(data.diagnosticPrototype?.launchPriceActive),
        deliveryBusinessDays:
          typeof data.diagnosticPrototype?.deliveryBusinessDays === 'number'
            ? data.diagnosticPrototype.deliveryBusinessDays
            : DEFAULT_OFFERS_CONFIG.diagnosticPrototype.deliveryBusinessDays,
        stripePaymentLink: (data.diagnosticPrototype?.stripePaymentLink || '').trim(),
      },
      diagnosticIa: {
        priceHt:
          typeof data.diagnosticIa?.priceHt === 'number'
            ? data.diagnosticIa.priceHt
            : DEFAULT_OFFERS_CONFIG.diagnosticIa.priceHt,
        deliveryBusinessDays:
          typeof data.diagnosticIa?.deliveryBusinessDays === 'number'
            ? data.diagnosticIa.deliveryBusinessDays
            : DEFAULT_OFFERS_CONFIG.diagnosticIa.deliveryBusinessDays,
        stripePaymentLink: (data.diagnosticIa?.stripePaymentLink || '').trim(),
      },
      sprintProduction: {
        startingPriceHt:
          typeof data.sprintProduction?.startingPriceHt === 'number'
            ? data.sprintProduction.startingPriceHt
            : DEFAULT_OFFERS_CONFIG.sprintProduction.startingPriceHt,
        deliveryBusinessDays:
          typeof data.sprintProduction?.deliveryBusinessDays === 'number'
            ? data.sprintProduction.deliveryBusinessDays
            : DEFAULT_OFFERS_CONFIG.sprintProduction.deliveryBusinessDays,
      },
      sprintIa: {
        startingPriceHt:
          typeof data.sprintIa?.startingPriceHt === 'number'
            ? data.sprintIa.startingPriceHt
            : DEFAULT_OFFERS_CONFIG.sprintIa.startingPriceHt,
        deliveryBusinessDays:
          typeof data.sprintIa?.deliveryBusinessDays === 'number'
            ? data.sprintIa.deliveryBusinessDays
            : DEFAULT_OFFERS_CONFIG.sprintIa.deliveryBusinessDays,
      },
      followUp: {
        maintenanceMonthlyHt:
          typeof data.followUp?.maintenanceMonthlyHt === 'number'
            ? data.followUp.maintenanceMonthlyHt
            : DEFAULT_OFFERS_CONFIG.followUp.maintenanceMonthlyHt,
        retainerMonthlyHt:
          typeof data.followUp?.retainerMonthlyHt === 'number'
            ? data.followUp.retainerMonthlyHt
            : DEFAULT_OFFERS_CONFIG.followUp.retainerMonthlyHt,
      },
    };
  } catch {
    return DEFAULT_OFFERS_CONFIG;
  }
}
