// ============================================================================
// APEX // Lightweight SVG line-art previews for the equipment gallery
// Colours come from CSS variables so they follow the active theme.
// ============================================================================
const S = { stroke: 'rgb(var(--ink) / 0.75)', strokeWidth: 2, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
const A = { stroke: 'rgb(var(--volt))', strokeWidth: 2.5, fill: 'none', strokeLinecap: 'round' };
const C = { stroke: 'rgb(var(--cyan))', strokeWidth: 1.5, fill: 'none', strokeDasharray: '3 4' };

const drawings = {
  rack: (
    <>
      <path {...S} d="M40 150V30M120 150V30M40 30h80M28 150h104" />
      <path {...S} d="M55 150V40M105 150V40" opacity="0.5" />
      <path {...A} d="M18 82h124" />
      <rect x="10" y="66" width="10" height="32" rx="2" {...A} />
      <rect x="140" y="66" width="10" height="32" rx="2" {...A} />
      <path {...S} d="M60 118h40M68 118v14M92 118v14" />
      <path {...C} d="M150 40v100" />
    </>
  ),
  cable: (
    <>
      <path {...S} d="M25 150V25h110v125M20 150h120" />
      <circle cx="35" cy="45" r="6" {...S} />
      <circle cx="125" cy="45" r="6" {...S} />
      <path {...A} d="M35 51 70 110M125 51 90 110" />
      <path {...A} d="M64 110h12M84 110h12" />
      <rect x="22" y="100" width="12" height="40" {...S} />
      <rect x="126" y="100" width="12" height="40" {...S} />
      <circle cx="80" cy="32" r="5" {...C} />
    </>
  ),
  dumbbell: (
    <>
      <path {...S} d="M20 140h120M30 140 45 60M130 140 115 60M40 90h80M45 60h70" />
      {[52, 72, 92, 112].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="78" width="5" height="12" {...A} />
          <rect x={x + 3} y="78" width="5" height="12" {...A} />
        </g>
      ))}
      {[60, 80, 100].map((x) => (
        <g key={x}>
          <circle cx={x} cy="50" r="7" {...S} />
          <path {...S} d={`M${x - 4} 43a4 4 0 0 1 8 0`} />
        </g>
      ))}
    </>
  ),
  cryo: (
    <>
      <rect x="50" y="22" width="60" height="118" rx="30" {...S} />
      <path {...S} d="M42 150h76M46 140h68" />
      <path {...A} d="M58 60h44M58 85h44M58 110h44" opacity="0.8" />
      <path {...C} d="M80 30v104" />
      <rect x="122" y="70" width="16" height="24" rx="2" {...S} />
    </>
  ),
  treadmill: (
    <>
      <path {...S} d="M20 130q60 -30 120 0" />
      <path {...A} d="M24 136q56 -28 112 0" />
      <path {...S} d="M125 125 135 50M135 50h-20M120 60h18" />
      <circle cx="30" cy="140" r="6" {...S} />
      <circle cx="130" cy="140" r="6" {...S} />
      <path {...C} d="M35 115 70 105 110 108" />
    </>
  ),
  rower: (
    <>
      <path {...S} d="M20 130h120M30 130v-10h20M110 130V90" />
      <circle cx="122" cy="95" r="18" {...S} />
      <circle cx="122" cy="95" r="10" {...A} />
      <rect x="55" y="112" width="22" height="8" rx="2" {...A} />
      <path {...S} d="M104 92 80 100" />
      <path {...C} d="M40 120h60" />
    </>
  ),
};

export default function EquipmentPreview({ type, className = '' }) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <defs>
        <pattern id={`grid-${type}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="rgb(var(--line))" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="160" height="160" fill={`url(#grid-${type})`} />
      {drawings[type]}
    </svg>
  );
}
