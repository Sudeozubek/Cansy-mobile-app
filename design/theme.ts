/**
 * Cansy Design Tokens v4 — Visual Refinement
 * See VISUAL_DESIGN_v4.md for full guidelines.
 */

export const colors = {
  light: {
    // Brand
    indigo: '#4F46E5',
    indigoLight: '#6366F1',
    indigoHover: '#4338CA',
    lavender: '#A5B4FC',
    lavenderSoft: '#C7D2FE',
    cyanWhisper: '#67E8F9',

    // Semantic
    success: '#22C55E',
    successSoft: 'rgba(34,197,94,0.08)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245,158,11,0.08)',
    danger: '#F04444',
    dangerSoft: 'rgba(240,68,68,0.08)',

    // Neutrals — soft lavender-white base so glass cards read clearly
    bg: '#F3F1FA',
    surface: 'rgba(255,255,255,0.78)',
    surfaceSolid: '#FFFFFF',
    borderGlass: 'rgba(255,255,255,0.72)',
    border: 'rgba(99,102,241,0.10)',
    ink: '#111827',
    inkNavy: '#172554',
    inkSecondary: '#6B7280',
    inkTertiary: '#9CA3AF',

    // Glass shadow
    shadowGlass: 'rgba(79,70,229,0.08)',

    // Atmosphere (for gradient blobs)
    atmosphereIndigo: 'rgba(79,70,229,0.05)',
    atmosphereLavender: 'rgba(165,180,252,0.05)',
    atmosphereCyan: 'rgba(103,232,249,0.025)',
    overlayScrim: 'rgba(15,23,42,0.45)',

    // Text/icons on saturated brand surfaces (primary buttons, selected chips)
    onPrimary: '#FFFFFF',
  },
  dark: {
    indigo: '#818CF8',
    indigoLight: '#A5B4FC',
    indigoHover: '#6366F1',
    lavender: '#A5B4FC',
    lavenderSoft: 'rgba(165,180,252,0.15)',
    cyanWhisper: 'rgba(103,232,249,0.06)',

    success: '#22C55E',
    successSoft: 'rgba(34,197,94,0.12)',
    warning: '#F59E0B',
    warningSoft: 'rgba(245,158,11,0.12)',
    danger: '#F04444',
    dangerSoft: 'rgba(240,68,68,0.12)',

    bg: '#0C1222',
    surface: 'rgba(26,35,64,0.65)',
    surfaceSolid: '#243052',
    borderGlass: 'rgba(165,180,252,0.12)',
    border: 'rgba(165,180,252,0.2)',
    ink: '#F3F4F6',
    inkNavy: '#EEF2FF',
    inkSecondary: '#C5CDD8',
    inkTertiary: '#94A3B8',

    shadowGlass: 'rgba(0,0,0,0.35)',
    atmosphereIndigo: 'rgba(129,140,248,0.08)',
    atmosphereLavender: 'rgba(165,180,252,0.06)',
    atmosphereCyan: 'rgba(103,232,249,0.04)',
    overlayScrim: 'rgba(0,0,0,0.72)',

    onPrimary: '#FFFFFF',
  },
} as const;

export const glass = {
  light: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderColor: 'rgba(255,255,255,0.72)',
    borderWidth: 1,
    // backdropFilter handled via BlurView in RN
  },
  dark: {
    backgroundColor: 'rgba(26,35,64,0.65)',
    borderColor: 'rgba(165,180,252,0.12)',
    borderWidth: 1,
  },
} as const;

export const typography = {
  display: { fontSize: 38, lineHeight: 42, fontWeight: '600' as const, letterSpacing: -0.8 },
  displaySm: { fontSize: 30, lineHeight: 34, fontWeight: '600' as const, letterSpacing: -0.5 },
  h1: { fontSize: 24, lineHeight: 30, fontWeight: '600' as const, letterSpacing: -0.3 },
  h2: { fontSize: 18, lineHeight: 24, fontWeight: '500' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyMedium: { fontSize: 15, lineHeight: 22, fontWeight: '500' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '500' as const, letterSpacing: 0.88 },
} as const;

export const radius = { sm: 10, md: 14, lg: 18, xl: 22, full: 999 } as const;

export const motion = {
  pressScale: 0.98,
  tabFade: 200,
  scoreArc: 700,
  savingsCount: 500,
  sheetSpring: { damping: 20, stiffness: 200 },
} as const;
