import { getTranslations } from 'next-intl/server';
import { cae, isCaeConfigured, missingCaeFields } from '@/lib/cae';

/**
 * Bloc « structure qui porte l'activité » (CAE).
 * Les valeurs viennent de src/lib/cae.ts. Tant qu'elles ne sont pas toutes remplies :
 * - en production, le bloc n'est pas rendu (aucune donnée inventée n'est publiée) ;
 * - en développement, il affiche la liste des champs manquants.
 */
export default async function CaeBlock({ locale, className = '' }: { locale: string; className?: string }) {
  const t = await getTranslations({ locale, namespace: 'caeBlock' });

  if (!isCaeConfigured()) {
    if (process.env.NODE_ENV === 'production') return null;
    return (
      <div role="note" className={`border border-dashed border-black/30 p-4 font-mono text-xs text-zinc-600 ${className}`}>
        {t('missing', { fields: missingCaeFields().join(', ') })}
      </div>
    );
  }

  return (
    <dl className={`grid gap-y-2 text-sm text-zinc-700 sm:grid-cols-[10rem_1fr] ${className}`}>
      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">{t('nameLabel')}</dt>
      <dd>{cae.name}</dd>
      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">{t('legalFormLabel')}</dt>
      <dd>{cae.legalForm}</dd>
      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">{t('siretLabel')}</dt>
      <dd className="font-mono">{cae.siret}</dd>
      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">{t('addressLabel')}</dt>
      <dd>
        {cae.streetAddress}, {cae.postalCode} {cae.addressLocality}, {cae.addressCountry}
      </dd>
    </dl>
  );
}
