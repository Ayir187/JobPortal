import { useRef, useState, useEffect } from 'react';

/**
 * Tactile Magnetic Button:
 * - Subtle magnetic cursor pull toward pointer on hover
 * - Animated warm copper/ivory shimmer sweep across button surface
 * - Respects `prefers-reduced-motion`
 */
export default function MagneticButton({
  children,
  className = '',
  strength = 0.24,
  type = 'button',
  onClick,
  disabled = false,
  ...props
}) {
  const btnRef = useRef(null);
  const rafRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0, hovered: false });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => {
      mq.removeEventListener?.('change', handler);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e) => {
    if (reducedMotion || disabled || !btnRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!btnRef.current) return;
      const rect = btnRef.current.getBoundingClientRect();
      const dx = (clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (clientY - (rect.top + rect.height / 2)) * strength;
      setOffset({
        x: Math.max(-10, Math.min(10, dx)),
        y: Math.max(-7, Math.min(7, dy)),
        hovered: true,
      });
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setOffset({ x: 0, y: 0, hovered: false });
  };

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      data-magnetic="true"
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        reducedMotion
          ? undefined
          : {
              transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
              transition: offset.hovered
                ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease, box-shadow 200ms ease'
                : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease, box-shadow 200ms ease',
            }
      }
      className={`group/mag relative overflow-hidden transform-gpu will-change-transform active:scale-[0.98] ${className}`}
      {...props}
    >
      {/* Warm Shimmer Sweep */}
      {!reducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFFDF9]/30 to-transparent transition-transform duration-700 ease-out group-hover/mag:translate-x-[320%]"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}
