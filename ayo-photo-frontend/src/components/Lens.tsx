import { useEffect, useRef } from 'react';

/**
 * A restrained 3D camera lens built from stacked SVG layers and CSS 3D
 * transforms. No WebGL, no libraries, no images, about 2 KB of markup.
 *
 *  - `aperture` (0 to 1) opens or closes the iris.
 *  - On devices with a real pointer, the lens tilts slightly towards it.
 *  - On touch devices and with "reduce motion", it stays still.
 *  - It is decorative, so it is hidden from assistive technology.
 */
interface Props {
  aperture?: number;
  className?: string;
}

const TICKS = Array.from({ length: 72 }, (_, i) => i);
const BLADES = Array.from({ length: 8 }, (_, i) => i);

const octagon = (r: number) =>
  BLADES.map((i) => {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
  }).join(' ');

const Lens = ({ aperture = 0.5, className = '' }: Props) => {
  const stage = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    const lens = body.current;
    if (!el || !lens) return;
    const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canTilt || calm) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        lens.style.setProperty('--ry', `${(12 + x * 26).toFixed(2)}deg`);
        lens.style.setProperty('--rx', `${(-8 - y * 22).toFixed(2)}deg`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  // 0 -> small opening (f/16), 1 -> wide open (f/1.4)
  const scale = 0.42 + Math.min(Math.max(aperture, 0), 1) * 0.9;

  return (
    <div
      ref={stage}
      aria-hidden="true"
      className={`relative aspect-square w-full ${className}`}
      style={{ perspective: '1000px' }}
    >
      <style>{`
        .rl-body{transform-style:preserve-3d;transform:rotateX(var(--rx,-8deg)) rotateY(var(--ry,12deg));transition:transform .5s cubic-bezier(.2,.7,.2,1)}
        .rl-iris{transition:transform .7s cubic-bezier(.2,.7,.2,1)}
        @media (prefers-reduced-motion: reduce){.rl-body,.rl-iris{transition:none}}
      `}</style>

      <div ref={body} className="rl-body absolute inset-[4%]">
        {/* 1. Outer barrel with focus scale */}
        <svg viewBox="-110 -110 220 220" className="absolute inset-0 h-full w-full" style={{ transform: 'translateZ(0px)' }}>
          <circle r="106" fill="#0a0a0a" stroke="#2a2a2a" strokeWidth="1.5" />
          <circle r="96" fill="none" stroke="#1c1c1c" strokeWidth="10" />
          {TICKS.map((i) => (
            <line
              key={i}
              x1="0"
              y1={i % 6 === 0 ? -100 : -98}
              x2="0"
              y2="-92"
              stroke={i % 6 === 0 ? '#bdbdbd' : '#555'}
              strokeWidth={i % 6 === 0 ? 1.2 : 0.7}
              transform={`rotate(${i * 5})`}
            />
          ))}
        </svg>

        {/* 2. Inner mount ring */}
        <svg viewBox="-110 -110 220 220" className="absolute inset-0 h-full w-full" style={{ transform: 'translateZ(26px)' }}>
          <circle r="82" fill="#111" stroke="#333" strokeWidth="1" />
          <circle r="76" fill="none" stroke="#222" strokeWidth="4" />
          <circle r="70" fill="none" stroke="#3a3a3a" strokeWidth="0.6" />
        </svg>

        {/* 3. Iris */}
        <div className="absolute inset-0 overflow-hidden rounded-full" style={{ transform: 'translateZ(52px) scale(0.64)' }}>
          <svg viewBox="-110 -110 220 220" className="rl-iris h-full w-full overflow-visible" style={{ transform: `scale(${scale.toFixed(3)})` }}>
            <path
              fillRule="evenodd"
              fill="#070707"
              d={`M-400,-400 H400 V400 H-400 Z M${octagon(60)
                .split(' ')
                .map((p, i) => (i === 0 ? p : `L${p}`))
                .join(' ')} Z`}
            />
            {BLADES.map((i) => {
              const a = (Math.PI / 4) * i + Math.PI / 8;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 60}
                  y1={Math.sin(a) * 60}
                  x2={Math.cos(a + 0.9) * 150}
                  y2={Math.sin(a + 0.9) * 150}
                  stroke="#262626"
                  strokeWidth="1"
                />
              );
            })}
            <polygon points={octagon(60)} fill="none" stroke="#4a4a4a" strokeWidth="0.8" />
          </svg>
        </div>

        {/* 4. Glass */}
        <svg viewBox="-110 -110 220 220" className="absolute inset-0 h-full w-full" style={{ transform: 'translateZ(80px) scale(0.64)' }}>
          <defs>
            <radialGradient id="rl-glass" cx="35%" cy="30%" r="80%">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
              <stop offset="0.45" stopColor="#8aa0b8" stopOpacity="0.05" />
              <stop offset="1" stopColor="#000" stopOpacity="0.35" />
            </radialGradient>
          </defs>
          <circle r="104" fill="url(#rl-glass)" />
          <circle r="104" fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1" />
          <path d="M-62,-52 A82,82 0 0 1 -14,-84" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="46" cy="52" r="5" fill="#f59e0b" fillOpacity="0.28" />
          <circle cx="46" cy="52" r="1.6" fill="#fbbf24" fillOpacity="0.8" />
        </svg>
      </div>
    </div>
  );
};

export default Lens;