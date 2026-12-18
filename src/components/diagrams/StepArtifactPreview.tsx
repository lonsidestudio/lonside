interface StepArtifactPreviewProps {
  stepNum: string;
  labels: {
    s1Rows: [string, string, string];
    s2Header: string;
    s2Deducted: string;
    s3Branch: string;
    s3Status: string;
  };
}

/**
 * Mini aperçu filaire monochrome du livrable concret de chaque étape (01, 02, 03).
 * Zéro shadow, zéro hover, 100 % vectoriel/HTML.
 */
export default function StepArtifactPreview({ stepNum, labels }: StepArtifactPreviewProps) {
  if (stepNum === '01') {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-white/10 bg-black/50 p-3.5 space-y-2 font-mono text-[10px]"
      >
        <div className="flex items-center justify-between text-zinc-300">
          <span>P0 · {labels.s1Rows[0]}</span>
          <span className="px-1.5 py-0.5 rounded bg-white text-black font-semibold">CRIT</span>
        </div>
        <div className="flex items-center justify-between text-zinc-400">
          <span>P1 · {labels.s1Rows[1]}</span>
          <span className="px-1.5 py-0.5 rounded border border-white/20 text-zinc-300">HIGH</span>
        </div>
        <div className="flex items-center justify-between text-zinc-500">
          <span>P2 · {labels.s1Rows[2]}</span>
          <span className="px-1.5 py-0.5 rounded border border-white/10 text-zinc-500">NEXT</span>
        </div>
      </div>
    );
  }

  if (stepNum === '02') {
    return (
      <div
        aria-hidden="true"
        className="rounded-xl border border-white/10 bg-black/50 p-3.5 space-y-2.5 font-mono text-[10px]"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-2 text-zinc-300">
          <span>{labels.s2Header}</span>
          <span className="text-white">100% FIXE</span>
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 w-4/5 rounded-full bg-white/25" />
          <div className="h-1.5 w-3/5 rounded-full bg-white/15" />
        </div>
        <div className="pt-1 flex items-center justify-between text-zinc-300">
          <span>− {labels.s2Deducted}</span>
          <span className="w-2 h-2 rounded-full bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-white/10 bg-black/50 p-3.5 space-y-2.5 font-mono text-[10px]"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <span className="text-zinc-300">{labels.s3Branch}</span>
        <span className="px-1.5 py-0.5 rounded bg-white text-black font-semibold">
          {labels.s3Status}
        </span>
      </div>
      <div className="flex items-center justify-between text-zinc-400">
        <span>tests · build · deploy</span>
        <span className="text-white">✓ ✓ ✓</span>
      </div>
    </div>
  );
}
