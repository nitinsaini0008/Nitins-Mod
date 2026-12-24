import type { AppListing } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/types';

/* Match the two core listings by slug OR title so the special covers always
   apply, whatever slug variant is stored. */
function kindOf(app: AppListing): 'nitinos' | 'kali' | 'generic' {
  const id = `${app.slug} ${app.title}`.toLowerCase().replace(/[^a-z]/g, '');
  if (id.includes('nitinos')) return 'nitinos';
  if (id.includes('kalilinux')) return 'kali';
  return 'generic';
}

function hueFor(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) % 360;
  return h;
}

/* Sparkle star scattered over the cover. */
function Sparkle({ x, y, size, delay }: { x: string; y: string; size: number; delay: string }) {
  return (
    <svg
      className="absolute cover-sparkle pointer-events-none"
      style={{ left: x, top: y, animationDelay: delay }}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" fill="currentColor" />
    </svg>
  );
}

/* Golden crown emblem for Nitin-OS. */
function CrownEmblem({ size }: { size: number }) {
  return (
    <svg width={size} height={size * 0.66} viewBox="0 0 96 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="crown-g" x1="0" y1="0" x2="96" y2="64">
          <stop offset="0" stopColor="#fef3c7" />
          <stop offset="0.45" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <path
        d="M14 50 L9 18 L30 34 L48 10 L66 34 L87 18 L82 50 Z"
        fill="url(#crown-g)"
        stroke="rgba(254,243,199,0.95)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="14" y="52" width="68" height="6" rx="3" fill="url(#crown-g)" />
      <circle cx="48" cy="42" r="3.4" fill="#fef9c3" />
      <circle cx="9" cy="16" r="2.6" fill="#fde68a" />
      <circle cx="48" cy="8" r="2.6" fill="#fde68a" />
      <circle cx="87" cy="16" r="2.6" fill="#fde68a" />
    </svg>
  );
}

/* Dragon emblem for Kali Linux Simulator. */
function DragonEmblem({ size }: { size: number }) {
  return (
    <svg width={size} height={size * 0.66} viewBox="0 0 96 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="dragon-g" x1="0" y1="0" x2="96" y2="64">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <path
        d="M12 50 C6 36, 22 28, 32 36 C40 42, 34 52, 24 48 M32 36 C32 22, 54 17, 64 27 C74 37, 64 49, 50 44 M64 27 C72 15, 62 5, 50 9"
        stroke="url(#dragon-g)"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="51" cy="10" r="3" fill="#a5f3fc" />
      <path d="M12 50 l-5 4 M24 48 l-2 6" stroke="url(#dragon-g)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function CoverBanner({ app, tall }: { app: AppListing; tall?: boolean }) {
  const kind = kindOf(app);
  const hue = hueFor(app.slug);
  const h = tall ? 'h-72 sm:h-96' : 'h-56 sm:h-64';
  const emblemSize = tall ? 170 : 108;

  const isNitinos = kind === 'nitinos';
  const accent = isNitinos ? '#fbbf24' : '#22d3ee';
  const accent2 = isNitinos ? '#b45309' : '#1d4ed8';

  return (
    <div
      className={`relative w-full ${h} overflow-hidden flex flex-col items-center justify-center gap-3 px-4 cover-drift`}
      style={{
        background: `
          radial-gradient(120% 90% at 85% 10%, ${accent2}55, transparent 55%),
          radial-gradient(130% 100% at 10% 90%, ${accent}40, transparent 60%),
          radial-gradient(60% 45% at 50% 62%, ${accent}22, transparent 70%),
          linear-gradient(150deg, hsl(224, 50%, 8%), hsl(232, 55%, 5%))`,
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* fine grid texture */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.10]" aria-hidden="true">
        <defs>
          <pattern id={`grid-${app.slug}`} width="34" height="34" patternUnits="userSpaceOnUse">
            <path d="M 34 0 L 0 0 0 34" fill="none" stroke={accent} strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${app.slug})`} />
      </svg>

      {/* breathing glow orb */}
      <div
        className="absolute w-64 h-64 rounded-full cover-glow pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${accent}50, transparent 65%)`,
          top: '-20%',
          left: '28%',
        }}
      />

      {/* sparkles */}
      <span style={{ color: accent }}>
        <Sparkle x="12%" y="18%" size={tall ? 16 : 11} delay="0s" />
        <Sparkle x="82%" y="24%" size={tall ? 13 : 9} delay="1.2s" />
        <Sparkle x="70%" y="70%" size={tall ? 15 : 10} delay="2.1s" />
        <Sparkle x="20%" y="76%" size={tall ? 11 : 8} delay="0.7s" />
      </span>

      {/* category eyebrow */}
      <p
        className="relative text-[10px] font-mono uppercase tracking-[0.3em]"
        style={{ color: accent, textShadow: `0 0 12px ${accent}80` }}
      >
        {CATEGORY_LABELS[app.category]}
      </p>

      {/* emblem */}
      <div className="relative cover-float">
        {isNitinos ? <CrownEmblem size={emblemSize} /> : <DragonEmblem size={emblemSize} />}
      </div>

      {/* big shining name */}
      <p
        className={`relative font-display font-bold tracking-wide text-center line-clamp-2 cover-shine-text ${
          tall ? 'text-3xl sm:text-5xl' : 'text-xl sm:text-2xl'
        }`}
        style={{
          background: isNitinos
            ? 'linear-gradient(100deg, #b45309 15%, #fde047 40%, #fffbeb 50%, #fde047 60%, #b45309 85%)'
            : 'linear-gradient(100deg, #1e40af 15%, #22d3ee 40%, #e0f2fe 50%, #22d3ee 60%, #1e40af 85%)',
          backgroundSize: '220% 100%',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          filter: `drop-shadow(0 0 18px ${accent}66)`,
        }}
      >
        {app.title}
      </p>

      {(app.version || app.size) && (
        <p className="relative text-[10px] sm:text-xs font-mono text-white/55">
          {[app.version && `v${app.version}`, app.size].filter(Boolean).join('  ·  ')}
        </p>
      )}

      {/* shine sweep */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="cover-shine absolute top-0 bottom-0 w-1/3"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.09), transparent)' }}
        />
      </div>
    </div>
  );
}
