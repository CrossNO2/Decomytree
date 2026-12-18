import { motion, useReducedMotion } from 'framer-motion';

const flakes = Array.from({ length: 34 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 101}%`,
  size: 2 + (index % 4),
  delay: (index % 9) * 0.7,
  duration: 9 + (index % 7),
  drift: ((index % 5) - 2) * 22,
  opacity: 0.18 + (index % 4) * 0.1,
}));

export const Snowfall = (): JSX.Element => {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,.52),transparent_56%)]" />
    {flakes.map((flake) => (
      <motion.span
        key={flake.id}
        className="absolute top-[-8px] rounded-full bg-white"
        style={{ left: flake.left, width: flake.size, height: flake.size, opacity: flake.opacity }}
        animate={prefersReducedMotion ? undefined : { y: ['0vh', '110vh'], x: [0, flake.drift, -flake.drift, flake.drift / 2], rotate: [0, 120, 240] }}
        transition={prefersReducedMotion ? undefined : { duration: flake.duration, delay: flake.delay, repeat: Infinity, ease: 'linear' }}
      />
    ))}
    </div>
  );
};
