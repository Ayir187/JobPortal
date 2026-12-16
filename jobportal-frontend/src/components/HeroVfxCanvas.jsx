import { useEffect, useRef, useState } from 'react';

/**
 * Full-bleed interactive HTML5 Canvas VFX layer for the Hero section:
 * - Flowing organic golden-copper silk waves / Bezier light ribbons (#BE8352, #926142, #C0A592)
 * - Weightless floating warm dust motes drifting upward & reacting to cursor velocity (ripple/attraction)
 * - Subtle warm cursor-following radial spotlight
 * - GPU-friendly, properly cleaned up on unmount, and respects `prefers-reduced-motion`
 */
export default function HeroVfxCanvas({ containerRef }) {
  const canvasRef = useRef(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 40, active: false });
  const [reducedMotion, setReducedMotion] = useState(false);

  const pointerRef = useRef({
    x: 0.5,
    y: 0.45,
    tx: 0.5,
    ty: 0.45,
    vx: 0,
    vy: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    inside: false,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMqChange);

    const canvas = canvasRef.current;
    if (!canvas) return () => mq.removeEventListener?.('change', onMqChange);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return () => mq.removeEventListener?.('change', onMqChange);

    let rafId = null;
    let width = 0;
    let height = 0;
    let pointerQueued = false;
    let latestEvent = null;

    // Warm dust motes
    const MOTE_COUNT = 54;
    const motes = Array.from({ length: MOTE_COUNT }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      baseR: 1.1 + Math.random() * 2.4,
      speedY: 0.00018 + Math.random() * 0.00032,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.00025 + Math.random() * 0.00045,
      ox: 0,
      oy: 0,
      ovx: 0,
      ovy: 0,
      alpha: 0.22 + Math.random() * 0.45,
      color: i % 3 === 0 ? '190, 131, 82' : i % 3 === 1 ? '146, 97, 66' : '192, 165, 146',
    }));

    // Organic Bezier silk ribbons
    const ribbons = [
      {
        yRatio: 0.28,
        amp: 46,
        freq: 1.35,
        speed: 0.00055,
        phase: 0.4,
        color: 'rgba(190, 131, 82, 0.24)',
        glow: 'rgba(190, 131, 82, 0.12)',
        width: 2.2,
        parallax: 26,
      },
      {
        yRatio: 0.46,
        amp: 62,
        freq: 1.05,
        speed: 0.00042,
        phase: 2.1,
        color: 'rgba(146, 97, 66, 0.19)',
        glow: 'rgba(146, 97, 66, 0.08)',
        width: 1.8,
        parallax: 38,
      },
      {
        yRatio: 0.64,
        amp: 52,
        freq: 1.55,
        speed: 0.00048,
        phase: 3.9,
        color: 'rgba(192, 165, 146, 0.34)',
        glow: 'rgba(192, 165, 146, 0.14)',
        width: 2.6,
        parallax: 20,
      },
      {
        yRatio: 0.78,
        amp: 36,
        freq: 1.8,
        speed: 0.00062,
        phase: 5.2,
        color: 'rgba(190, 131, 82, 0.16)',
        glow: 'rgba(135, 144, 120, 0.08)',
        width: 1.4,
        parallax: 16,
      },
    ];

    const resize = () => {
      const host = containerRef?.current || canvas.parentElement;
      if (!host) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const processPointer = () => {
      pointerQueued = false;
      const e = latestEvent;
      if (!e) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const now = performance.now();
      const dt = Math.max(8, now - (pointerRef.current.lastTime || now));

      const rawVx = ((nx - pointerRef.current.lastX) * rect.width) / dt;
      const rawVy = ((ny - pointerRef.current.lastY) * rect.height) / dt;

      pointerRef.current.tx = nx;
      pointerRef.current.ty = ny;
      pointerRef.current.vx = Math.max(-2.5, Math.min(2.5, rawVx));
      pointerRef.current.vy = Math.max(-2.5, Math.min(2.5, rawVy));
      pointerRef.current.lastX = nx;
      pointerRef.current.lastY = ny;
      pointerRef.current.lastTime = now;
      pointerRef.current.inside = true;

      setSpotlight({ x: nx * 100, y: ny * 100, active: true });
    };

    const handlePointerMove = (e) => {
      latestEvent = e;
      if (!pointerQueued) {
        pointerQueued = true;
        requestAnimationFrame(processPointer);
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current.inside = false;
      setSpotlight((prev) => ({ ...prev, active: false }));
    };

    resize();
    window.addEventListener('resize', resize);
    const hostEl = containerRef?.current || window;
    hostEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    hostEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const drawSilkRibbon = (ribbon, time, px, py) => {
      const segments = 9;
      const stepX = width / segments;
      const baseY = ribbon.yRatio * height + (py - 0.5) * ribbon.parallax;
      const cursorPx = px * width;
      const cursorPy = py * height;

      const points = [];
      for (let i = 0; i <= segments; i++) {
        const x = i * stepX;
        const wave =
          Math.sin(i * 0.72 * ribbon.freq + time * ribbon.speed + ribbon.phase) *
            ribbon.amp +
          Math.cos(i * 0.4 + time * ribbon.speed * 0.7 + ribbon.phase) *
            (ribbon.amp * 0.35);

        // Cursor ripple bend
        const dist = Math.hypot(x - cursorPx, baseY - cursorPy);
        const influence = pointerRef.current.inside
          ? Math.max(0, 1 - dist / 320)
          : 0;
        const ripple =
          influence *
          ((pointerRef.current.vy * 22) +
            Math.sin(dist * 0.025 - time * 0.004) * 18);

        points.push({ x, y: baseY + wave + ripple });
      }

      // Soft ribbon fill wash
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 0; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      ctx.lineTo(width, points[points.length - 1].y);

      ctx.strokeStyle = ribbon.color;
      ctx.lineWidth = ribbon.width;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Secondary luminous silk highlight
      ctx.strokeStyle = ribbon.glow;
      ctx.lineWidth = ribbon.width * 5;
      ctx.stroke();
    };

    const drawFrame = (time) => {
      ctx.clearRect(0, 0, width, height);

      // Ease pointer & decay velocity
      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.07;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.07;
      pointerRef.current.vx *= 0.92;
      pointerRef.current.vy *= 0.92;

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const cursorPx = px * width;
      const cursorPy = py * height;
      const speedMag = Math.hypot(pointerRef.current.vx, pointerRef.current.vy);

      // 1. Flowing Golden-Copper Silk Ribbons
      for (let i = 0; i < ribbons.length; i++) {
        drawSilkRibbon(ribbons[i], mq.matches ? 0 : time, px, py);
      }

      // 2. Weightless Warm Dust Motes with Cursor Ripple & Attraction/Repulsion
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (!mq.matches) {
          m.y -= m.speedY;
          m.x += Math.sin(time * 0.0008 + m.driftPhase) * m.driftAmp;
          if (m.y < -0.04) {
            m.y = 1.04;
            m.x = Math.random();
            m.ox = 0;
            m.oy = 0;
          }
          if (m.x < -0.04) m.x = 1.04;
          if (m.x > 1.04) m.x = -0.04;
        }

        const mx = m.x * width + m.ox;
        const my = m.y * height + m.oy;

        if (!mq.matches && pointerRef.current.inside) {
          const dx = mx - cursorPx;
          const dy = my - cursorPy;
          const dist = Math.hypot(dx, dy);
          const radius = 175;
          if (dist > 1 && dist < radius) {
            const force = (1 - dist / radius);
            // Gentle attraction when cursor is calm, magnetic ripple repulsion when moving fast
            if (speedMag > 0.35) {
              m.ovx += (dx / dist) * force * (0.45 + speedMag * 0.65);
              m.ovy += (dy / dist) * force * (0.45 + speedMag * 0.65);
            } else {
              m.ovx -= (dx / dist) * force * 0.14;
              m.ovy -= (dy / dist) * force * 0.14;
            }
          }
        }

        // Spring back and damp
        m.ovx = m.ovx * 0.91 - m.ox * 0.02;
        m.ovy = m.ovy * 0.91 - m.oy * 0.02;
        m.ox += m.ovx;
        m.oy += m.ovy;

        const drawX = m.x * width + m.ox;
        const drawY = m.y * height + m.oy;

        // Soft outer warm halo
        ctx.beginPath();
        ctx.arc(drawX, drawY, m.baseR * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${m.color}, ${m.alpha * 0.18})`;
        ctx.fill();

        // Core dust mote
        ctx.beginPath();
        ctx.arc(drawX, drawY, m.baseR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${m.color}, ${m.alpha})`;
        ctx.fill();
      }

      if (!mq.matches) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    if (mq.matches) {
      drawFrame(0);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      mq.removeEventListener?.('change', onMqChange);
      window.removeEventListener('resize', resize);
      hostEl.removeEventListener('pointermove', handlePointerMove);
      hostEl.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [containerRef]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Ambient warm gradient washes */}
      <div className="absolute -top-28 right-[-8%] h-[460px] w-[460px] rounded-full bg-[#EDE2D6]/85 blur-3xl" />
      <div className="absolute -bottom-24 left-[-6%] h-[380px] w-[380px] rounded-full bg-[#BE8352]/14 blur-3xl" />

      {/* Interactive Cursor-Following Warm Radial Spotlight */}
      {!reducedMotion && (
        <div
          className="absolute inset-0 transition-opacity duration-500 will-change-transform"
          style={{
            opacity: spotlight.active ? 1 : 0.45,
            background: `radial-gradient(560px circle at ${spotlight.x}% ${spotlight.y}%, rgba(190, 131, 82, 0.18), rgba(237, 226, 214, 0.08) 45%, transparent 72%)`,
          }}
        />
      )}

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
