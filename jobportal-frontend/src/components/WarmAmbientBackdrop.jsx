import { useEffect, useRef, useState } from 'react';

/**
 * Shared Warm Ambient Backdrop across Landing, Auth left panel, and Dashboard workspaces:
 * - Layered warm-ivory/sand/copper ambient washes (#F7F1E9, #EDE2D6, #BE8352) at very low opacity
 * - Gentle cursor-reactive parallax that never obscures tables, forms, or buttons
 * - Respects `prefers-reduced-motion` and cleans up animation frames cleanly
 */
export default function WarmAmbientBackdrop({ variant = 'dashboard', hostRef }) {
  const localRef = useRef(null);
  const rafRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0, gx: 55, gy: 35 });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);

    const targetEl = hostRef?.current || localRef.current?.parentElement || window;

    const handleMove = (e) => {
      if (mq.matches) return;
      const clientX = e.clientX;
      const clientY = e.clientY;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);

      rafRef.current = requestAnimationFrame(() => {
        const container = hostRef?.current || localRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
        setOffset({
          x: (nx - 0.5) * 2,
          y: (ny - 0.5) * 2,
          gx: Math.round(nx * 100),
          gy: Math.round(ny * 100),
        });
      });
    };

    targetEl.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      mq.removeEventListener?.('change', onChange);
      targetEl.removeEventListener('pointermove', handleMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [hostRef]);

  const intensity =
    variant === 'hero' ? 1 : variant === 'auth' ? 0.9 : 0.6;

  return (
    <div
      ref={localRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle warm cursor-reactive spotlight */}
      {!reducedMotion && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: intensity,
            background: `radial-gradient(560px circle at ${offset.gx}% ${offset.gy}%, rgba(190, 131, 82, ${
              variant === 'dashboard' ? '0.075' : '0.14'
            }), rgba(237, 226, 214, 0.05) 48%, transparent 74%)`,
          }}
        />
      )}

      {/* Top-right soft warm sand & copper wash */}
      <div
        className="absolute -right-24 -top-28 h-[420px] w-[420px] rounded-full bg-[#EDE2D6]/75 blur-3xl transform-gpu will-change-transform"
        style={
          reducedMotion
            ? undefined
            : {
                opacity: intensity,
                transform: `translate3d(${(offset.x * -14).toFixed(1)}px, ${(
                  offset.y * -10
                ).toFixed(1)}px, 0)`,
                transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
        }
      />

      {/* Bottom-left subtle terracotta/copper wash */}
      <div
        className="absolute -bottom-28 -left-20 h-[360px] w-[360px] rounded-full bg-[#BE8352]/12 blur-3xl transform-gpu will-change-transform"
        style={
          reducedMotion
            ? undefined
            : {
                opacity: intensity,
                transform: `translate3d(${(offset.x * 16).toFixed(1)}px, ${(
                  offset.y * 12
                ).toFixed(1)}px, 0)`,
                transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
        }
      />

      {/* Subtle architectural hairline orbital ring for editorial continuity */}
      <svg
        viewBox="0 0 600 600"
        className="absolute -right-32 top-1/4 h-[480px] w-[480px] transform-gpu will-change-transform"
        style={
          reducedMotion
            ? { opacity: 0.22 * intensity }
            : {
                opacity: 0.28 * intensity,
                transform: `translate3d(${(offset.x * -8).toFixed(1)}px, ${(
                  offset.y * -8
                ).toFixed(1)}px, 0)`,
                transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
        }
      >
        <circle
          cx="300"
          cy="300"
          r="240"
          fill="none"
          stroke="#BE8352"
          strokeOpacity="0.24"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <circle
          cx="300"
          cy="300"
          r="175"
          fill="none"
          stroke="#C0A592"
          strokeOpacity="0.3"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
