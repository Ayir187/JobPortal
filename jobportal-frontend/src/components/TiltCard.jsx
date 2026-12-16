import { useRef, useState, useEffect } from 'react';

/**
 * Reusable 3D Perspective Tilt & Warm Copper Specular Sheen Card:
 * - Supports full 3D perspective tilt (for Landing/Hero cards) OR gentle sheen-only elevation (for dense dashboards via `maxTilt={0}` or low `maxTilt`)
 * - Warm copper specular sheen (`linear-gradient` highlight) tracks cursor across surface
 * - Warm copper border highlight & subtle elevation on hover
 * - Respects `prefers-reduced-motion`
 */
export default function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  scale = 1.012,
  sheenOpacity = 1,
  onClick,
  as: Component = 'div',
}) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tiltState, setTiltState] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    hovered: false,
  });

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
    if (reducedMotion || !cardRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (clientX - rect.left) / rect.width;
      const py = (clientY - rect.top) / rect.height;

      const ry = maxTilt > 0 ? (px - 0.5) * (maxTilt * 2) : 0;
      const rx = maxTilt > 0 ? (0.5 - py) * (maxTilt * 2) : 0;

      setTiltState({
        rx,
        ry,
        gx: Math.round(px * 100),
        gy: Math.round(py * 100),
        hovered: true,
      });
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setTiltState({
      rx: 0,
      ry: 0,
      gx: 50,
      gy: 50,
      hovered: false,
    });
  };

  const transformStyle = reducedMotion
    ? undefined
    : {
        transform: tiltState.hovered
          ? maxTilt > 0
            ? `perspective(1000px) rotateX(${tiltState.rx.toFixed(2)}deg) rotateY(${tiltState.ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`
            : `translate3d(0, -2px, 0) scale3d(${scale}, ${scale}, ${scale})`
          : maxTilt > 0
          ? 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
          : 'translate3d(0, 0, 0) scale3d(1, 1, 1)',
        transition: tiltState.hovered
          ? 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease'
          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease',
      };

  const angle = Math.round(
    Math.atan2(tiltState.gy - 50, tiltState.gx - 50) * (180 / Math.PI) + 135
  );

  return (
    <Component
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={transformStyle}
      className={`relative transform-gpu will-change-transform transition-colors duration-200 hover:border-[#BE8352] hover:shadow-lg hover:shadow-[#41261E]/8 ${className}`}
    >
      {/* Dynamic warm copper specular sheen tracking cursor */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: tiltState.hovered ? sheenOpacity : 0,
            background: `linear-gradient(${angle}deg, rgba(190, 131, 82, 0.16) 0%, rgba(255, 253, 249, 0.28) 38%, transparent 72%), radial-gradient(280px circle at ${tiltState.gx}% ${tiltState.gy}%, rgba(190, 131, 82, 0.13), transparent 65%)`,
          }}
        />
      )}
      <div className="relative z-20 h-full">{children}</div>
    </Component>
  );
}
