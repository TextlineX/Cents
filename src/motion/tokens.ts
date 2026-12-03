export const motionTokens = {
  duration: {
    instant: 0.08,
    fast: 0.12,
    normal: 0.18,
    layout: 0.22,
    sheet: 0.28,
    navigation: 0.3,
  },
  ease: {
    standard: [0.2, 0.8, 0.2, 1],
    enter: [0.16, 1, 0.3, 1],
    exit: [0.4, 0, 1, 1],
  },
  spring: {
    settle: {
      type: "spring",
      stiffness: 400,
      damping: 35,
      mass: 0.8,
    },
    reorder: {
      type: "spring",
      stiffness: 350,
      damping: 30,
    },
  },
  transition: {
    fast: {
      duration: 0.12,
      ease: [0.2, 0.8, 0.2, 1],
    },
    normal: {
      duration: 0.18,
      ease: [0.2, 0.8, 0.2, 1],
    },
    layout: {
      duration: 0.22,
      ease: [0.2, 0.8, 0.2, 1],
    },
  },
} as const;
