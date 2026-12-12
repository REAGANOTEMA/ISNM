export const animations = {
  ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
  easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
  durations: {
    fast: '160ms',
    base: '280ms',
    slow: '700ms',
    cinematic: '1400ms',
  },
  /** Respect the user's reduced-motion preference. */
  prefersReducedMotion: () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
} as const;
