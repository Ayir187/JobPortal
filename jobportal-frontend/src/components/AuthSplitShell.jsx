import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import TiltCard from './TiltCard';
import KineticText from './KineticText';
import WarmAmbientBackdrop from './WarmAmbientBackdrop';

/**
 * Strict Split-Screen Auth Shell with Stationary Left-Panel Astrolabe/Orbital Ambient VFX:
 * - Desktop (`lg+`): outer `lg:h-screen lg:overflow-hidden`
 * - Left Panel (50%): stationary `lg:h-screen lg:overflow-hidden`, floating warm-copper geometric astrolabe/orbital rings,
 *   cursor-reactive parallax depth layers, custom SVG architectural illustration, brand story & metrics
 * - Right Panel (50%): independently scrollable `lg:h-screen lg:overflow-y-auto`, `#FFFDF9` surface, generous `pb-16`
 * - Mobile/Tablet (`< lg`): stacks cleanly with normal vertical scrolling
 */
export default function AuthSplitShell({
  eyebrow,
  title,
  subtitle,
  children,
}) {
  const leftPanelRef = useRef(null);
  const rafRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0, gx: 50, gy: 40 });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMq);
    return () => {
      mq.removeEventListener?.('change', onMq);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleLeftPointerMove = (e) => {
    if (reducedMotion || !leftPanelRef.current) return;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!leftPanelRef.current) return;
      const rect = leftPanelRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (cx - rect.left) / rect.width;
      const ny = (cy - rect.top) / rect.height;
      setParallax({
        x: (nx - 0.5) * 2,
        y: (ny - 0.5) * 2,
        gx: Math.round(nx * 100),
        gy: Math.round(ny * 100),
      });
    });
  };

  const handleLeftPointerLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setParallax({ x: 0, y: 0, gx: 50, gy: 40 });
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F1E9] lg:flex lg:h-screen lg:overflow-hidden">
      {/* Left Stationary Editorial Panel with Orbital Astrolabe & Cursor-Reactive Parallax */}
      <div
        ref={leftPanelRef}
        onPointerMove={handleLeftPointerMove}
        onPointerLeave={handleLeftPointerLeave}
        className="relative flex flex-col justify-between overflow-hidden border-b border-[#E4D5C7] bg-[#EDE2D6]/78 px-6 py-8 sm:px-10 lg:h-screen lg:w-1/2 lg:overflow-hidden lg:border-b-0 lg:border-r lg:px-12 lg:py-10"
      >
        {/* Shared Warm Ambient Backdrop + Cursor-Reactive Glow */}
        <WarmAmbientBackdrop variant="auth" hostRef={leftPanelRef} />

        {/* Layer 1 (Deep): Geometric Warm-Copper Astrolabe & Orbital Rings */}
        <div
          aria-hidden="true"
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `translate3d(${(parallax.x * -14).toFixed(1)}px, ${(parallax.y * -14).toFixed(1)}px, 0)`,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }
          }
          className="pointer-events-none absolute -right-24 -top-24 h-[380px] w-[380px] transform-gpu will-change-transform"
        >
          <motion.svg
            viewBox="0 0 380 380"
            className="h-full w-full"
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 68, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="190"
              cy="190"
              r="168"
              fill="none"
              stroke="#BE8352"
              strokeOpacity="0.28"
              strokeWidth="1.2"
              strokeDasharray="6 10"
            />
            <circle
              cx="190"
              cy="190"
              r="128"
              fill="none"
              stroke="#926142"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
            <circle cx="190" cy="22" r="4" fill="#BE8352" fillOpacity="0.55" />
            <circle cx="318" cy="190" r="3.5" fill="#926142" fillOpacity="0.5" />
          </motion.svg>
        </div>

        {/* Layer 2 (Mid): Counter-Rotating Bottom-Left Astrolabe Arc */}
        <div
          aria-hidden="true"
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `translate3d(${(parallax.x * 18).toFixed(1)}px, ${(parallax.y * 16).toFixed(1)}px, 0)`,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }
          }
          className="pointer-events-none absolute -bottom-28 -left-24 h-[340px] w-[340px] transform-gpu will-change-transform"
        >
          <motion.svg
            viewBox="0 0 340 340"
            className="h-full w-full"
            animate={reducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="170"
              cy="170"
              r="148"
              fill="none"
              stroke="#926142"
              strokeOpacity="0.22"
              strokeWidth="1.4"
              strokeDasharray="10 8"
            />
            <circle
              cx="170"
              cy="170"
              r="102"
              fill="none"
              stroke="#C0A592"
              strokeOpacity="0.4"
              strokeWidth="1.2"
            />
            <circle cx="170" cy="68" r="4.5" fill="#879078" fillOpacity="0.55" />
          </motion.svg>
        </div>

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="warm-btn inline-flex items-center gap-2 rounded-xl border border-[#E4D5C7] bg-[#FFFDF9]/85 px-3.5 py-2 text-xs font-semibold text-[#41261E]"
          >
            <ArrowLeft className="h-4 w-4 text-[#926142]" />
            <span>Back to JobPortal</span>
          </Link>
          <span className="font-editorial text-2xl font-bold tracking-tight text-[#41261E]">
            JobPortal<span className="text-[#926142]">.</span>
          </span>
        </div>

        {/* Center Editorial Story & Parallax Architectural Career Illustration */}
        <div
          className="relative z-10 my-8 lg:my-0"
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `translate3d(${(parallax.x * 7).toFixed(1)}px, ${(parallax.y * 5).toFixed(1)}px, 0)`,
                  transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                }
          }
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BE8352]/40 bg-[#FFFDF9]/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#926142] backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#BE8352]" />
            {eyebrow}
          </span>

          <h1 className="mt-4 font-editorial text-3xl font-semibold leading-tight text-[#41261E] xl:text-4xl">
            <KineticText
              segments={[
                'Where',
                'ambitious',
                { text: 'craft', className: 'italic text-[#926142]' },
                'meets',
                'thoughtful',
                'hiring',
                'teams.',
              ]}
              stagger={0.045}
            />
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#59483E] xl:text-base">
            Built directly on structured talent profiles, verified candidate skills, and transparent application milestones.
          </p>

          {/* 3D Tilt Architectural / Career SVG Illustration Card */}
          <TiltCard
            maxTilt={6}
            scale={1.015}
            className="mt-6 rounded-2xl border border-[#E4D5C7] bg-[#FFFDF9]/90 p-5 shadow-lg shadow-[#41261E]/8 backdrop-blur-sm"
          >
            <svg
              viewBox="0 0 460 170"
              className="h-auto w-full"
              role="img"
              aria-label="Architectural career progression illustration"
            >
              <rect x="0" y="0" width="460" height="170" rx="12" fill="#F7F1E9" />
              <path
                d="M36 146 L36 72 A38 38 0 0 1 112 72 L112 146 Z"
                fill="#EDE2D6"
                stroke="#C0A592"
                strokeWidth="1.5"
              />
              <path
                d="M132 146 L132 52 A46 46 0 0 1 224 52 L224 146 Z"
                fill="#FFFDF9"
                stroke="#BE8352"
                strokeWidth="1.75"
              />
              <path
                d="M244 146 L244 82 A34 34 0 0 1 312 82 L312 146 Z"
                fill="#EDE2D6"
                stroke="#C0A592"
                strokeWidth="1.5"
              />
              <circle cx="385" cy="54" r="28" fill="#BE8352" fillOpacity="0.22" stroke="#BE8352" strokeWidth="1.5" />
              <circle cx="385" cy="54" r="14" fill="#926142" fillOpacity="0.85" />

              <path
                d="M74 114 C118 114, 134 78, 178 78 C222 78, 238 96, 278 96 C322 96, 344 54, 385 54"
                fill="none"
                stroke="#926142"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <circle cx="74" cy="114" r="5" fill="#926142" />
              <circle cx="178" cy="78" r="6" fill="#BE8352" stroke="#FFFDF9" strokeWidth="2" />
              <circle cx="278" cy="96" r="5" fill="#879078" stroke="#FFFDF9" strokeWidth="2" />

              <line x1="20" y1="146" x2="440" y2="146" stroke="#C0A592" strokeWidth="1.5" />
              <rect x="334" y="106" width="98" height="28" rx="6" fill="#FFFDF9" stroke="#E4D5C7" />
              <text x="346" y="124" fill="#41261E" fontSize="10" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                92% Match Rate
              </text>
            </svg>
          </TiltCard>
        </div>

        {/* Bottom Platform Metrics */}
        <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-[#E4D5C7] pt-5">
          <div>
            <p className="font-editorial text-xl font-bold text-[#41261E]">1,200+</p>
            <p className="text-xs text-[#88766A]">Active Roles</p>
          </div>
          <div>
            <p className="font-editorial text-xl font-bold text-[#41261E]">350+</p>
            <p className="text-xs text-[#88766A]">Partner Teams</p>
          </div>
          <div>
            <p className="flex items-center gap-1 font-editorial text-xl font-bold text-[#41261E]">
              92%
              <ShieldCheck className="h-4 w-4 text-[#879078]" />
            </p>
            <p className="text-xs text-[#88766A]">Placement Rate</p>
          </div>
        </div>
      </div>

      {/* Right Independently Scrollable Form Panel */}
      <div className="bg-[#FFFDF9] lg:h-screen lg:w-1/2 lg:overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-6 py-10 pb-16 sm:px-10 lg:py-12 lg:pb-16"
        >
          <div className="mb-7">
            <h2 className="font-editorial text-3xl font-semibold text-[#41261E]">{title}</h2>
            <p className="mt-2 text-sm text-[#88766A]">{subtitle}</p>
          </div>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
