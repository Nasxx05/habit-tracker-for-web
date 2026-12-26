import { AnimatePresence, motion } from 'framer-motion';

interface RollingNumberProps {
  value: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Tactile mechanical rolling counter: smoothly slides each digit vertically when values change.
 */
export default function RollingNumber({ value, className = '', style }: RollingNumberProps) {
  const chars = String(value).split('');

  return (
    <span className={`inline-flex overflow-hidden leading-none tnum ${className}`} style={style}>
      {chars.map((char, idx) => (
        <span
          key={`${idx}-${chars.length}`}
          className="relative inline-flex justify-center"
          style={{ minWidth: /\d/.test(char) ? '0.62em' : undefined }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={char}
              initial={{ y: '65%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-65%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="inline-block"
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
