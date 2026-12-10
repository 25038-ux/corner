/**
 * Single source of visual values for every component.
 * Reference #7 palette, typography, and layout additions approved by the user.
 * Propose missing tokens and obtain approval before adding them.
 */

export const colors = {
  canvas: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceSubtle: "#F2F2F0",
  textPrimary: "#171714",
  textSecondary: "#575753",
  textOnAction: "#FFFFFF",
  border: "#D6D6D1",
  action: "#171714",
  actionHover: "#333330",
  focusRing: "#171714",
  brand: "#F3260B",
  brandStrong: "#BA220B",
  accent: "#D6FF00",
  mapWater: "#D8E8F6",
  mapPark: "#E4EFCF",
  transparent: "transparent",
} as const;

// Approved typefaces shared by the app and its Figma design.
export const fontFamilies = {
  sans: '"Manrope", system-ui, sans-serif',
  display: '"Outfit", sans-serif',
  // Arabic-only family. Approved exception to the two-typeface rule: only one
  // Latin family and the Arabic family are active per locale.
  arabic: '"IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif',
} as const;

// Exactly three heading sizes and one body size.
export const typeScale = {
  heading1: "4rem",
  heading2: "2.5rem",
  heading3: "1.5rem",
  body: "1rem",
} as const;

export const fontWeights = {
  body: 400,
  emphasis: 600,
  heading: 900,
  arabicHeading: 700,
} as const;

export const lineHeights = {
  heading: 1,
  arabicHeading: 1.2,
  body: 1.6,
  arabicBody: 1.65,
} as const;

export const measures = {
  body: "68ch",
} as const;

export const typography = {
  heading1: {
    fontFamily: fontFamilies.display,
    fontSize: typeScale.heading1,
    fontWeight: fontWeights.heading,
    lineHeight: lineHeights.heading,
  },
  heading2: {
    fontFamily: fontFamilies.display,
    fontSize: typeScale.heading2,
    fontWeight: fontWeights.heading,
    lineHeight: lineHeights.heading,
  },
  heading3: {
    fontFamily: fontFamilies.display,
    fontSize: typeScale.heading3,
    fontWeight: fontWeights.heading,
    lineHeight: lineHeights.heading,
  },
  body: {
    fontFamily: fontFamilies.sans,
    fontSize: typeScale.body,
    fontWeight: fontWeights.body,
    lineHeight: lineHeights.body,
  },
} as const;

export const spacing = {
  0: "0",
  1: "0.25rem",
  2: "0.5rem",
  3: "0.75rem",
  4: "1rem",
  6: "1.5rem",
  8: "2rem",
  12: "3rem",
  16: "4rem",
  24: "6rem",
} as const;

export const radii = {
  none: "0",
  small: "0.25rem",
  medium: "0.5rem",
  large: "1rem",
  pill: "9999px",
} as const;

// Resting elements have no drop shadow. Propose any additional shadow for approval.
export const shadows = {
  none: "none",
} as const;

// Structural values approved alongside the reference-based palette.
export const layout = {
  pageMax: "75rem",
  sidebar: "15rem",
  cardMin: "17.5rem",
  dialogMax: "35rem",
  control: "3rem",
  bottomNav: "4.5rem",
  avatar: "2.5rem",
  icon: "1.25rem",
  iconLarge: "1.5rem",
  breakpointSmall: "640px",
  breakpointLarge: "1024px",
} as const;

export const borders = {
  thin: "1px",
  strong: "2px",
  focus: "3px",
} as const;

export const rotation = {
  left: "-4deg",
  right: "4deg",
} as const;

export const motion = {
  scale: { press: 0.96, hover: 1.03 },
  // Milliseconds. Convert to seconds only at an API boundary that requires seconds.
  duration: {
    reduced: 0,
    uiFast: 150,
    uiDefault: 200,
    uiSlow: 250,
    story: 400,
    entranceFast: 400,
    entranceDefault: 600,
    entranceSlow: 800,
  },
  easing: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    entrance: "cubic-bezier(0, 0, 0.2, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
    linear: "linear",
  },
  // Consumers must handle this preference and disable nonessential movement.
  reducedMotionQuery: "(prefers-reduced-motion: reduce)",
} as const;

export const tokens = {
  colors,
  fontFamilies,
  typeScale,
  fontWeights,
  lineHeights,
  measures,
  typography,
  spacing,
  radii,
  shadows,
  layout,
  borders,
  rotation,
  motion,
} as const;

export type DesignTokens = typeof tokens;
