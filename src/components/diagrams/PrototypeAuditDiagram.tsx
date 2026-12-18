import { getTranslations } from 'next-intl/server';
import { Check, ArrowRight } from 'lucide-react';

interface PrototypeAuditDiagramProps {
  locale: string;
  days?: number;
}

export default async function PrototypeAuditDiagram({
  locale,
  days = 3,
}: PrototypeAuditDiagramProps) {
  const t = await getTranslations({ locale, namespace: 'diagrams.prototypeAudit' });
  const layers = t.raw('layers') as Array<{ num: string; name: string; check: string }>;
  const outputs = t.raw('outputs') as string[];

  return (
    <section
      aria-label={t('ariaLabel', { days })}
      className="rounded-2xl bg-zinc-950 text-white border border-black/15 p-6 sm:p-8 lg:p-10 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative z-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-white" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
              {t('tag')}
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
            {t('duration', { days })}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 5 couches inspectées */}
          <div className="lg:col-span-8 space-y-2.5">
            {layers.map((layer) => (
              <div
                key={layer.num}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-zinc-400">{layer.num}</span>
                  <span className="font-medium text-sm text-white">{layer.name}</span>
                </div>
                <span className="font-mono text-[11px] text-zinc-400 sm:text-right">
                  {layer.check}
                </span>
              </div>
            ))}
          </div>

          {/* Sortie concrète */}
          <div className="lg:col-span-4 rounded-xl bg-white text-black p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-600">
                {t('outputTag')}
              </span>
              <ArrowRight className="w-4 h-4 text-black" aria-hidden="true" />
            </div>
            <ul className="space-y-2.5">
              {outputs.map((out) => (
                <li key={out} className="flex items-center gap-2.5 text-sm font-medium text-black">
                  <span className="w-4 h-4 rounded-full bg-black text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" aria-hidden="true" />
                  </span>
                  <span>{out}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
