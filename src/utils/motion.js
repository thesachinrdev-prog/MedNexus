export const EASE_OUT = [0.22, 1, 0.36, 1];

export const TIMINGS = {
  micro: 0.15,
  standard: 0.22,
  panel: 0.28,
};

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 300,
  damping: 28,
  mass: 0.9,
};

export const staggerContainer = (staggerChildren = 0.045, delayChildren = 0.02) => ({
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const fadeUpItem = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: EASE_OUT,
    },
  },
};

export const pageTransition = (reduced = false) =>
  reduced
    ? { initial: false, animate: { opacity: 1 }, transition: { duration: 0 } }
    : {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.22, ease: EASE_OUT },
      };

export const popoverMotion = {
  initial: { opacity: 0, y: 6, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.18, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.98,
    transition: { duration: 0.14, ease: 'easeIn' },
  },
};
