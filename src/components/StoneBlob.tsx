import type { MoodId } from '../types';

interface Props {
  mood: MoodId;
  title: string;
  subtitle: string;
  onClick: () => void;
  style?: React.CSSProperties;
  className?: string;
}

function OrangeSlice() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
      <defs>
        <radialGradient id="orangeFlesh" cx="45%" cy="40%">
          <stop offset="0%" stopColor="#FFD54F" />
          <stop offset="50%" stopColor="#FFA726" />
          <stop offset="100%" stopColor="#FB8C00" />
        </radialGradient>
        <filter id="orangeGlow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Peel ring */}
      <circle cx="28" cy="28" r="24" fill="#EF6C00" filter="url(#orangeGlow)" />
      <circle cx="28" cy="28" r="21" fill="url(#orangeFlesh)" />
      {/* White pith */}
      <circle cx="28" cy="28" r="20" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
      {/* Segments */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const x2 = 28 + Math.cos(rad) * 19;
        const y2 = 28 + Math.sin(rad) * 19;
        return (
          <line
            key={angle}
            x1="28"
            y1="28"
            x2={x2}
            y2={y2}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.2"
          />
        );
      })}
      {/* Center */}
      <circle cx="28" cy="28" r="3.5" fill="#FFE0B2" />
      <circle cx="28" cy="28" r="2" fill="#FFCC80" />
      {/* Highlight */}
      <ellipse cx="20" cy="18" rx="6" ry="4" fill="rgba(255,255,255,0.3)" />
    </svg>
  );
}

function CoffeeBean({ rot = 0 }: { rot?: number }) {
  return (
    <svg
      width="16"
      height="22"
      viewBox="0 0 16 22"
      fill="none"
      style={{ transform: `rotate(${rot}deg)` }}
    >
      <ellipse cx="8" cy="11" rx="7" ry="10" fill="#3E2723" />
      <ellipse cx="8" cy="11" rx="5.5" ry="8.5" fill="#5D4037" />
      <ellipse cx="6.5" cy="8" rx="2.5" ry="4" fill="#6D4C41" opacity="0.5" />
      <path
        d="M8 2.5 Q10.5 11 8 19.5"
        stroke="#3E2723"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M8 3.5 Q6 11 8 18.5"
        stroke="#8D6E63"
        strokeWidth="0.6"
        fill="none"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

function CrescentMoon() {
  return (
    <svg width="50" height="50" viewBox="0 0 50 50" fill="none">
      <defs>
        <radialGradient id="moonG" cx="40%" cy="35%">
          <stop offset="0%" stopColor="#FFFDE7" />
          <stop offset="40%" stopColor="#FFE082" />
          <stop offset="100%" stopColor="#FFB300" />
        </radialGradient>
        <filter id="moonGl">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M32 5 C22 8 15 17 15 28 C15 39 23 47 35 47 C28 47 19 40 19 28 C19 16 26 8 32 5Z"
        fill="url(#moonG)"
        filter="url(#moonGl)"
      />
      {/* Craters */}
      <circle cx="24" cy="22" r="2.5" fill="rgba(255,180,0,0.25)" />
      <circle cx="28" cy="32" r="1.8" fill="rgba(255,180,0,0.2)" />
    </svg>
  );
}

export default function StoneBlob({ mood, title, subtitle, onClick, style, className = '' }: Props) {
  const stoneClass =
    mood === 'food' ? 'food' : mood === 'night' ? 'night' : 'active';

  return (
    <div
      className={`stone stone-${stoneClass} ${className}`}
      onClick={onClick}
      style={style}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      <div className="stone-shape" style={{ width: '100%', height: '100%' }}>
        <div className="stone-shine" />

        {mood === 'food' && (
          <>
            <div
              className="stone-icon"
              style={{ top: '8%', left: '14%', animationDelay: '0s' }}
            >
              <OrangeSlice />
            </div>
            {[
              { top: '18%', left: '68%', rot: -25, delay: '0.2s' },
              { top: '50%', left: '8%', rot: 35, delay: '0.6s' },
              { top: '65%', left: '72%', rot: -45, delay: '1s' },
              { top: '38%', left: '78%', rot: 20, delay: '0.4s' },
              { top: '72%', left: '28%', rot: -15, delay: '0.8s' },
              { top: '28%', left: '55%', rot: 55, delay: '0.5s' },
            ].map((b, i) => (
              <div
                key={i}
                className="stone-icon"
                style={{
                  top: b.top,
                  left: b.left,
                  animationDelay: b.delay,
                }}
              >
                <CoffeeBean rot={b.rot} />
              </div>
            ))}
          </>
        )}

        {mood === 'night' && (
          <>
            <div
              className="stone-icon"
              style={{ top: '6%', left: '26%', animationDelay: '0s' }}
            >
              <CrescentMoon />
            </div>
            {[
              { top: '15%', left: '68%', size: 11, delay: '0s' },
              { top: '28%', left: '78%', size: 7, delay: '0.4s' },
              { top: '52%', left: '14%', size: 9, delay: '0.8s' },
              { top: '68%', left: '72%', size: 6, delay: '0.2s' },
              { top: '42%', left: '58%', size: 5, delay: '0.6s' },
              { top: '22%', left: '16%', size: 6, delay: '1s' },
              { top: '62%', left: '42%', size: 4, delay: '0.5s' },
              { top: '35%', left: '85%', size: 5, delay: '0.9s' },
            ].map((s, i) => (
              <div
                key={i}
                className="star-particle"
                style={{
                  top: s.top,
                  left: s.left,
                  fontSize: s.size,
                  animationDelay: s.delay,
                }}
              >
                ✦
              </div>
            ))}
            {[
              { top: '38%', left: '82%', size: 11, delay: '0.2s' },
              { top: '58%', left: '10%', size: 8, delay: '0.7s' },
              { top: '78%', left: '58%', size: 6, delay: '1.1s' },
              { top: '48%', left: '5%', size: 5, delay: '0.4s' },
            ].map((b, i) => (
              <div
                key={`bub${i}`}
                className="stone-icon"
                style={{
                  top: b.top,
                  left: b.left,
                  width: b.size,
                  height: b.size,
                  borderRadius: '50%',
                  background: 'rgba(200, 180, 255, 0.3)',
                  border: '1.5px solid rgba(255,255,255,0.35)',
                  animationDelay: b.delay,
                  boxShadow: 'inset 0 0 4px rgba(255,255,255,0.3)',
                }}
              />
            ))}
          </>
        )}

        {mood === 'active' && (
          <>
            {[
              { top: '5%', left: '28%', size: 9, dx: '-12px', dy: '-18px', delay: '0s' },
              { top: '8%', left: '48%', size: 14, dx: '6px', dy: '-22px', delay: '0.25s' },
              { top: '3%', left: '58%', size: 7, dx: '16px', dy: '-12px', delay: '0.5s' },
              { top: '12%', left: '18%', size: 11, dx: '-16px', dy: '-10px', delay: '0.15s' },
              { top: '16%', left: '72%', size: 8, dx: '14px', dy: '-14px', delay: '0.7s' },
              { top: '6%', left: '42%', size: 5, dx: '2px', dy: '-20px', delay: '0.35s' },
              { top: '22%', left: '12%', size: 10, dx: '-10px', dy: '4px', delay: '0.9s' },
              { top: '14%', left: '82%', size: 6, dx: '12px', dy: '-6px', delay: '0.4s' },
              { top: '32%', left: '8%', size: 12, dx: '-14px', dy: '6px', delay: '0.6s' },
              { top: '28%', left: '78%', size: 8, dx: '15px', dy: '2px', delay: '0.1s' },
              { top: '10%', left: '35%', size: 6, dx: '-5px', dy: '-15px', delay: '0.8s' },
              { top: '20%', left: '55%', size: 4, dx: '8px', dy: '-8px', delay: '1s' },
            ].map((p, i) => (
              <div
                key={i}
                className="splash-particle"
                style={
                  {
                    top: p.top,
                    left: p.left,
                    width: p.size,
                    height: p.size,
                    animationDelay: p.delay,
                    '--dx': p.dx,
                    '--dy': p.dy,
                  } as React.CSSProperties
                }
              />
            ))}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ zIndex: 1, opacity: 0.35 }}
              viewBox="0 0 200 200"
              preserveAspectRatio="none"
            >
              <path
                d="M0 95 Q50 75 100 95 T200 95"
                fill="none"
                stroke="rgba(180,255,255,0.6)"
                strokeWidth="2.5"
              >
                <animate
                  attributeName="d"
                  values="M0 95 Q50 75 100 95 T200 95;M0 95 Q50 115 100 95 T200 95;M0 95 Q50 75 100 95 T200 95"
                  dur="3s"
                  repeatCount="indefinite"
                />
              </path>
              <path
                d="M0 125 Q50 105 100 125 T200 125"
                fill="none"
                stroke="rgba(180,255,255,0.35)"
                strokeWidth="1.5"
              >
                <animate
                  attributeName="d"
                  values="M0 125 Q50 105 100 125 T200 125;M0 125 Q50 145 100 125 T200 125;M0 125 Q50 105 100 125 T200 125"
                  dur="2.5s"
                  repeatCount="indefinite"
                />
              </path>
              <path
                d="M0 150 Q40 135 80 150 T160 150 T200 145"
                fill="none"
                stroke="rgba(180,255,255,0.2)"
                strokeWidth="1"
              >
                <animate
                  attributeName="d"
                  values="M0 150 Q40 135 80 150 T160 150 T200 145;M0 150 Q40 165 80 150 T160 150 T200 155;M0 150 Q40 135 80 150 T160 150 T200 145"
                  dur="3.5s"
                  repeatCount="indefinite"
                />
              </path>
            </svg>
          </>
        )}

        <div className="stone-content">
          <div className="stone-title">{title}</div>
          <div className="stone-subtitle">{subtitle}</div>
        </div>
      </div>
    </div>
  );
}
