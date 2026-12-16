import { motion } from 'framer-motion';

/**
 * Editorial Kinetic Typography:
 * Masked word-by-word / line-by-line rise (`translateY(100%)` -> `0`)
 * with smooth cubic-bezier easing `[0.22, 1, 0.36, 1]`.
 */
export default function KineticText({
  segments,
  className = '',
  delayOffset = 0.08,
  stagger = 0.055,
}) {
  return (
    <span className={`inline-block ${className}`}>
      {segments.map((seg, idx) => {
        const text = typeof seg === 'string' ? seg : seg.text;
        const segClass = typeof seg === 'string' ? '' : seg.className || '';
        return (
          <span
            key={`${text}-${idx}`}
            className="mr-[0.26em] inline-block overflow-hidden align-bottom pb-[0.06em]"
          >
            <motion.span
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.72,
                delay: delayOffset + idx * stagger,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`inline-block will-change-transform ${segClass}`}
            >
              {text}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
