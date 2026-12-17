import { getTranslations } from 'next-intl/server';
import { featureFlags } from '@/lib/feature-flags';

/**
 * Engagements contractuels (pénalités de retard, garantie corrective, SLA).
 *
 * Isolés dans ce seul composant, en attente de validation par la CAE :
 * - masqués par défaut (NEXT_PUBLIC_SHOW_ENGAGEMENTS=true pour les afficher) ;
 * - pour les retirer définitivement : supprimer ce dossier, ses appels
 *   et la clé « engagements » des dictionnaires.
 */
export default async function Engagements({ locale, className = '' }: { locale: string; className?: string }) {
  if (!featureFlags.engagements) return null;

  const t = await getTranslations({ locale, namespace: 'engagements' });
  const items = t.raw('items') as { label: string; title: string; desc: string }[];

  return (
    <section aria-labelledby="engagements-title" className={className}>
      <h2 id="engagements-title" className="font-display uppercase text-2xl sm:text-3xl tracking-tight text-black">
        {t('title')}
      </h2>
      <ul className="mt-6 grid gap-px bg-black/10 border border-black/10 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.label} className="bg-white p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">{item.label}</p>
            <p className="mt-2 font-medium text-black">{item.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.desc}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
