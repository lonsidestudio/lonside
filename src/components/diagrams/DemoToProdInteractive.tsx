'use client';

import { useState } from 'react';
import { ArrowRight, Check, AlertTriangle, ShieldCheck } from 'lucide-react';

type StageKey = 'before' | 'bridge' | 'after';

export interface DemoToProdCopy {
  ariaLabel: string;
  headerTag: string;
  headerRight: string;
  beforeTag: string;
  beforeTitle: string;
  beforeTools: string;
  beforeItems: string[];
  bridgeSteps: Array<{ num: string; label: string }>;
  afterTag: string;
  liveBadge: string;
  afterTitle: string;
  afterSub: string;
  afterItems: string[];
  stageHint: string;
  stageDetails: Record<StageKey, string>;
}

export default function DemoToProdInteractive({ copy }: { copy: DemoToProdCopy }) {
  const [activeStage, setActiveStage] = useState<StageKey>('bridge');

  return (
    <div
      className="w-full rounded-2xl bg-zinc-950 text-white border border-black/15 p-5 sm:p-8 lg:p-10 text-left relative overflow-hidden"
      aria-label={copy.ariaLabel}
    >
      {/* Subtle architectural dot pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      {/* Lumière de côté : soft directional side glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/[0.06] blur-3xl"
      />

      <div className="relative z-10 space-y-6">
        {/* Top architectural bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-white" />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
              {copy.headerTag}
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 hidden sm:inline">
            {copy.headerRight}
          </span>
        </div>

        {/* 3-stage interactive schematic */}
        <div
          role="tablist"
          aria-label={copy.stageHint}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch"
        >
          {/* STAGE 1 : EN DÉMO */}
          <button
            type="button"
            role="tab"
            aria-selected={activeStage === 'before'}
            onClick={() => setActiveStage('before')}
            className={`lg:col-span-4 text-left rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
              activeStage === 'before'
                ? 'border-white/70 bg-white/[0.07]'
                : 'border-dashed border-white/20 bg-white/[0.02] hover:border-white/45'
            }`}
          >
            <div className="space-y-1.5 w-full">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  {copy.beforeTag}
                </span>
                <AlertTriangle className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
              </div>
              <p className="font-display uppercase text-xl text-zinc-100 tracking-tight">
                {copy.beforeTitle}
              </p>
              <p className="font-mono text-[11px] text-zinc-400">{copy.beforeTools}</p>
            </div>

            <ul className="space-y-2 pt-2 border-t border-white/10 w-full">
              {copy.beforeItems.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-xs font-mono text-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full border border-zinc-500 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </button>

          {/* STAGE 2 : PASSERELLE LONSIDE */}
          <button
            type="button"
            role="tab"
            aria-selected={activeStage === 'bridge'}
            onClick={() => setActiveStage('bridge')}
            className={`lg:col-span-4 text-left rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
              activeStage === 'bridge'
                ? 'border-white/80 bg-white/[0.09]'
                : 'border-white/25 bg-white/[0.04] hover:border-white/50'
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3 w-full">
              <span className="font-display uppercase text-base tracking-[0.18em] text-white">
                LONSIDE
              </span>
              <ShieldCheck className="w-4 h-4 text-white" aria-hidden="true" />
            </div>

            <div className="space-y-2.5 w-full">
              {copy.bridgeSteps.map((step) => (
                <div
                  key={step.num}
                  className="flex items-center justify-between gap-3 rounded-lg bg-black/50 border border-white/10 px-3.5 py-2.5"
                >
                  <span className="font-mono text-[11px] text-zinc-400">{step.num}</span>
                  <span className="text-xs font-medium text-white flex-1">{step.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                </div>
              ))}
            </div>
          </button>

          {/* STAGE 3 : EN PRODUCTION */}
          <button
            type="button"
            role="tab"
            aria-selected={activeStage === 'after'}
            onClick={() => setActiveStage('after')}
            className={`lg:col-span-4 text-left rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
              activeStage === 'after'
                ? 'border-white bg-white text-black ring-1 ring-white/50'
                : 'border-white/90 bg-white/95 text-black hover:bg-white'
            }`}
          >
            <div className="space-y-1.5 w-full">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                  {copy.afterTag}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-black text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  {copy.liveBadge}
                </span>
              </div>
              <p className="font-display uppercase text-xl text-black tracking-tight">
                {copy.afterTitle}
              </p>
              <p className="font-mono text-[11px] text-zinc-600">{copy.afterSub}</p>
            </div>

            <ul className="space-y-2 pt-2 border-t border-black/10 w-full">
              {copy.afterItems.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-xs font-mono text-black">
                  <span className="w-4 h-4 rounded-full bg-black text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </button>
        </div>

        {/* Bandeau de détail dynamique lié à l'étape sélectionnée */}
        <div
          role="tabpanel"
          className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p
            key={activeStage}
            className="text-xs sm:text-sm text-zinc-200 leading-relaxed animate-[contentSwap_240ms_cubic-bezier(0.22,1,0.36,1)]"
          >
            {copy.stageDetails[activeStage]}
          </p>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 sm:whitespace-nowrap shrink-0">
            {copy.stageHint}
          </span>
        </div>
      </div>
    </div>
  );
}
