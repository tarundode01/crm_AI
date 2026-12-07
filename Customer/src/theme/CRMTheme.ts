export const CRMTheme = {
  colors: {
    // Light Luxe Aesthetics
    primary: '#2563EB', // Electric Indigo Blue
    primaryLight: '#60A5FA', // Sky Accent
    primaryTint: '#EFF6FF', // Ultra-soft Blue tint for card backgrounds
    primaryDark: '#1E293B', // Slate 800

    // Harmonious Accents
    emerald: '#10B981',
    emeraldTint: '#ECFDF5',
    amber: '#F59E0B',
    amberTint: '#FFFBEB',
    violet: '#8B5CF6',
    violetTint: '#F5F3FF',
    rose: '#F43F5E',
    roseTint: '#FFF1F2',

    // Pure Clean Light Mode Surfaces
    background: '#F8FAFC', // Luminous clean slate 50
    surface: '#FFFFFF',
    surfaceSubtle: '#F1F5F9',
    surfaceBorder: '#E2E8F0',
    surfaceBorderLight: '#F1F5F9',

    // High Contrast Crisp Typography
    textTitle: '#0F172A', // Slate 900
    textBody: '#334155', // Slate 700
    textMuted: '#64748B', // Slate 500
    textPlaceholder: '#94A3B8', // Slate 400

    // Soft Luxe Shadows
    shadowColor: '#64748B',
  },
  typography: {
    fontFamily: 'System',
    sizes: {
      tiny: 10,
      xs: 11,
      sm: 13,
      base: 14,
      md: 16,
      lg: 18,
      xl: 22,
      xxl: 26,
    },
    weights: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
      heavy: '800' as const,
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },
  radii: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    round: 9999,
  },
};
