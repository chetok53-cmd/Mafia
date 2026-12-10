/* eslint-disable import/prefer-default-export */
import { motion } from 'framer-motion';

interface TimeOfDayProps {
  circleColor: string;
  glowColor: string;
  yPosition: string;
  rays: boolean;
  isMoon: boolean;
}

export function TimeOfDay({
  circleColor,
  glowColor,
  yPosition,
  isMoon,
}: TimeOfDayProps) {
  return (
    <motion.div
      className={`absolute left-1/2 -translate-x-1/2 w-[120px] h-[120px]`}
      animate={{ top: yPosition }}
      transition={{ duration: 1, ease: 'easeInOut' }}
    >
      <svg
        width="120"
        height="120"
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Glow effect */}
        <motion.circle
          cx="48"
          cy="48"
          r="40"
          fill={glowColor}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: 'easeInOut',
          }}
        />
        {/* Main circle */}
        <circle cx="48" cy="48" r="32" fill={circleColor} />
        {/* Moon craters */}
        {isMoon && (
          <>
            <circle cx="30" cy="35" r="1.5" fill="#a0aec0" opacity="0.8" />
            <circle cx="40" cy="30" r="2" fill="#718096" opacity="0.7" />
            <circle cx="50" cy="40" r="2.5" fill="#a0aec0" opacity="0.9" />
            <circle cx="60" cy="38" r="1.8" fill="#718096" opacity="0.8" />
            <circle cx="45" cy="50" r="2" fill="#a0aec0" opacity="0.8" />
            <circle cx="55" cy="55" r="1.5" fill="#718096" opacity="0.7" />
            <circle cx="38" cy="55" r="2.2" fill="#a0aec0" opacity="0.85" />
            <circle cx="50" cy="60" r="2" fill="#718096" opacity="0.75" />
            <circle cx="62" cy="48" r="1.2" fill="#a0aec0" opacity="0.8" />
            <circle cx="48" cy="65" r="1.8" fill="#718096" opacity="0.8" />
          </>
        )}
      </svg>
    </motion.div>
  );
}
