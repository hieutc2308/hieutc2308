export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export function revealFromBelow(isVisible: boolean, delay = 0) {
  return {
    initial: { opacity: 1, y: 16 },
    animate: isVisible
      ? { opacity: 1, y: 0 }
      : { opacity: 1, y: 16 },
    transition: {
      duration: 0.55,
      delay,
      ease: MOTION_EASE,
    },
  };
}

export const subtleSpring = {
  type: "spring" as const,
  damping: 28,
  stiffness: 320,
};
