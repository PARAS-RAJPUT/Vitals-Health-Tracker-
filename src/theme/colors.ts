// Vitals — visual identity
// The app borrows its language from a bedside monitor: a dim clinical
// background, a cool teal for "steady" readings, and a coral pulse
// accent reserved for the one thing that should draw the eye: the
// live signal. Numbers are set in monospace, like a device readout,
// everything else in a quiet humanist sans.

export const colors = {
  // Surfaces
  bg: '#0F1B1E',
  bgElevated: '#152325',
  surface: '#16262A',
  surfaceAlt: '#1C2E31',
  border: '#243638',

  // Signal accents
  pulse: '#FF6B5B', // the one bright accent — used for the live/latest signal only
  pulseDim: '#7A3A33',
  teal: '#4ECDC4',
  tealDim: '#2E5A56',
  amber: '#F2C14E',

  // Text
  textPrimary: '#EAF2F1',
  textSecondary: '#8FA3A1',
  textMuted: '#5E7371',
  textOnPulse: '#0F1B1E',

  // Status
  good: '#4ECDC4',
  watch: '#F2C14E',
  alert: '#FF6B5B',
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;
