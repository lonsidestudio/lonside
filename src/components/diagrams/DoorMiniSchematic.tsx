interface DoorMiniSchematicProps {
  leftLabel: string;
  middleLabel: string;
  rightLabel: string;
  dashedLeft?: boolean;
}

/**
 * Mini schéma architectural monochrome (SVG vectoriel, 0 octet d'image).
 * Illustre instantanément le flux de chaque porte d'entrée.
 */
export default function DoorMiniSchematic({
  leftLabel,
  middleLabel,
  rightLabel,
  dashedLeft = false,
}: DoorMiniSchematicProps) {
  return (
    <svg
      viewBox="0 0 320 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-full h-12 text-black"
    >
      <rect
        x="1"
        y="8"
        width="84"
        height="40"
        rx="8"
        stroke="currentColor"
        strokeOpacity={dashedLeft ? '0.35' : '0.5'}
        strokeDasharray={dashedLeft ? '4 3' : undefined}
      />
      <text
        x="43"
        y="32"
        textAnchor="middle"
        fill="currentColor"
        fillOpacity="0.65"
        fontSize="10"
        fontFamily="monospace"
      >
        {leftLabel}
      </text>

      <line x1="85" y1="28" x2="115" y2="28" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M111 24L116 28L111 32" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />

      <rect x="118" y="8" width="84" height="40" rx="8" fill="#09090b" />
      <text
        x="160"
        y="32"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10"
        fontFamily="monospace"
      >
        {middleLabel}
      </text>

      <line x1="202" y1="28" x2="232" y2="28" stroke="currentColor" strokeOpacity="0.55" />
      <path d="M228 24L233 28L228 32" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.2" />

      <rect x="235" y="8" width="84" height="40" rx="8" stroke="currentColor" strokeWidth="1.5" />
      <text
        x="277"
        y="32"
        textAnchor="middle"
        fill="currentColor"
        fontSize="10"
        fontFamily="monospace"
        fontWeight="600"
      >
        {rightLabel}
      </text>
    </svg>
  );
}
