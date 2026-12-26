import { AnimatePresence, motion } from 'framer-motion';

interface ParticleBurstProps {
  burstKey: number;
}

const PARTICLES = [
  { angle: 0, dist: 24, color: '#6F935F', size: 5 },
  { angle: 45, dist: 28, color: '#D6B872', size: 4.5 },
  { angle: 90, dist: 22, color: '#9BC083', size: 5 },
  { angle: 135, dist: 27, color: '#D6B872', size: 4 },
  { angle: 180, dist: 24, color: '#6F935F', size: 5 },
  { angle: 225, dist: 26, color: '#9BC083', size: 4.5 },
  { angle: 270, dist: 23, color: '#D6B872', size: 5 },
  { angle: 315, dist: 27, color: '#6F935F', size: 4 },
];

export default function ParticleBurst({ burstKey }: ParticleBurstProps) {
  if (burstKey === 0) return null;

  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      <AnimatePresence>
        {PARTICLES.map((p, idx) => {
          const rad = (p.angle * Math.PI) / 180;
          const x = Math.cos(rad) * p.dist;
          const y = Math.sin(rad) * p.dist;
          return (
            <motion.span
              key={`${burstKey}-${idx}`}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
              animate={{ x, y, scale: 0, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="absolute rounded-full"
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
              }}
            />
          );
        })}
      </AnimatePresence>
    </span>
  );
}
