'use client';

interface CookiePreferenceButtonProps {
  label: string;
}

export default function CookiePreferenceButton({ label }: CookiePreferenceButtonProps) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('open-cookie-consent'))}
      className="w-full sm:w-auto max-w-full min-h-[44px] px-5 py-3 rounded-xl bg-black hover:bg-zinc-800 text-white font-mono text-xs uppercase tracking-[0.12em] transition-colors text-center sm:whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black"
    >
      {label}
    </button>
  );
}
