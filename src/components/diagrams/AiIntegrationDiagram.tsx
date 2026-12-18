import { getTranslations } from 'next-intl/server';
import { ArrowRight, Database, Shield, Cpu, Users } from 'lucide-react';

interface AiIntegrationDiagramProps {
  locale: string;
  days?: number;
}

export default async function AiIntegrationDiagram({
  locale,
  days = 5,
}: AiIntegrationDiagramProps) {
  const t = await getTranslations({ locale, namespace: 'diagrams.aiIntegration' });
  const nodes = t.raw('nodes') as Array<{
    key: string;
    tag: string;
    title: string;
    items: string[];
  }>;

  const icons = {
    si: Database,
    gateway: Shield,
    model: Cpu,
    team: Users,
  } as const;

  return (
    <section
      aria-label={t('ariaLabel')}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {nodes.map((node, idx) => {
            const Icon = icons[node.key as keyof typeof icons] || Shield;
            const isHighlighted = node.key === 'gateway';
            return (
              <div
                key={node.key}
                className={`rounded-xl p-5 flex flex-col justify-between gap-4 relative ${
                  isHighlighted
                    ? 'bg-white text-black border border-white'
                    : 'bg-white/[0.04] text-white border border-white/12'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                        isHighlighted ? 'text-zinc-600' : 'text-zinc-400'
                      }`}
                    >
                      {node.tag}
                    </span>
                    <Icon
                      className={`w-4 h-4 ${isHighlighted ? 'text-black' : 'text-zinc-300'}`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="font-display uppercase text-lg tracking-tight">{node.title}</p>
                </div>

                <ul
                  className={`space-y-1.5 pt-3 border-t text-xs font-mono ${
                    isHighlighted ? 'border-black/10 text-zinc-800' : 'border-white/10 text-zinc-400'
                  }`}
                >
                  {node.items.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>

                {idx < nodes.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full bg-zinc-900 border border-white/25 items-center justify-center text-white"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
