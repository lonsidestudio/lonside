'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DiagnosticFaqItem {
  q: string;
  a: string;
}

interface DiagnosticFaqProps {
  label: string;
  title: string;
  items: DiagnosticFaqItem[];
}

export default function DiagnosticFaq({ label, title, items }: DiagnosticFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="space-y-8" aria-labelledby="diagnostic-faq-heading">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.22em] text-zinc-500 uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-black" />
          <span>{label}</span>
        </div>
        <h2
          id="diagnostic-faq-heading"
          className="font-display uppercase text-2xl sm:text-4xl tracking-tight text-black font-normal"
        >
          {title}
        </h2>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const num = String(idx + 1).padStart(2, '0');
          return (
            <div
              key={item.q}
              className="rounded-xl border border-black/[0.08] bg-zinc-50/30 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer hover:bg-zinc-50/80 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black min-h-[52px]"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-zinc-500 shrink-0">{num}</span>
                  <span className="text-sm sm:text-base font-medium text-black tracking-tight">
                    {item.q}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className={`shrink-0 w-7 h-7 rounded-full border border-black/[0.12] flex items-center justify-center transition-all duration-200 ${
                    isOpen ? 'rotate-180 bg-black text-white border-black' : 'text-black'
                  }`}
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </span>
              </button>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-black/[0.04]">
                    <p className="text-sm text-zinc-600 font-normal leading-relaxed sm:pl-8">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
