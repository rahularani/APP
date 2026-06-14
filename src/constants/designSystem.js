/**
 * RAKSHA AI - UNIFIED DESIGN SYSTEM
 * Single source of truth for all visual design
 * Professional-grade spacing, typography, and component styling
 */

// ═══════════════════════════════════════════════════════════════════════════
// COLORS - Sky Blue & Emergency Red Theme
// ═══════════════════════════════════════════════════════════════════════════

export const colors = {
  // Primary Palette
  sky: {
    50:  '#F0F9FF',
    100: '#E0F2FE',
    200: '#BAE6FD',
    300: '#7DD3FC',
    400: '#38BDF8',
    500: '#0EA5E9',  // Main accent
    600: '#2196F3',  // Primary brand
    700: '#0369A1',
    800: '#075985',
    900: '#0C4A6E',
  },
  
  // Emergency Red/Orange
  red: {
    50:  '#FFF1F0',
    100: '#FFE4E1',
    200: '#FFC9C3',
    300: '#FFA59A',
    400: '#FF6B35',  // Bright orange
    500: '#E8420A',  // SOS red (primary)
    600: '#C73A08',  // Deep red
    700: '#B02D06',  // Darker
    800: '#7B1A14',  // Very dark
    900: '#4A0F0A',
  },
  
  // Supporting Colors
  purple: {
    400: '#A78BFA',
    500: '#8B5CF6',
    600: '#7C3AED',
  },
  
  green: {
    400: '#34D399',
    500: '#10B981',
    600: '#059669',
  },
  
  orange: {
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
  },
  
  pink: {
    400: '#F472B6',
    500: '#EC4899',
    600: '#DB2777',
  },
  
  // Neutrals - Light Theme
  gray: {
    0:   '#FFFFFF',
    50:  '#F9FAFB',
    100: '#F5F6FA',
    200: '#EEF0F8',
    300: '#E5E7EB',
    400: '#D1D5DB',
    500: '#9CA3AF',
    600: '#6B7280',
    700: '#4B5563',
    800: '#374151',
    900: '#0D0D0D',
  },
  
  // Dark Theme Neutrals
  dark: {
    50:  '#252830',
    100: '#1C1E28',
    200: '#161820',
    300: '#0F1117',
    400: '#0B0D12',
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// THEMES - Light & Dark Mode
// ═══════════════════════════════════════════════════════════════════════════

export const lightTheme = {
  // Brand
  primary:   colors.sky[600],
  secondary: colors.purple[500],
  accent:    colors.sky[500],
  
  // Status
  success: colors.green[500],
  warning: colors.orange[500],
  danger:  colors.red[500],
  info:    colors.sky[500],
  
  // Emergency
  sos:     colors.red[500],
  sosGlow: colors.red[400],
  
  // Backgrounds
  background:  colors.gray[0],
  background2: colors.gray[100],
  background3: colors.gray[200],
  surface:     colors.gray[0],
  surface2:    colors.gray[50],
  card:        colors.gray[0],
  
  // Text
  text:          colors.gray[900],
  textSecondary: colors.gray[600],
  textLight:     colors.gray[500],
  textMuted:     colors.gray[400],
  textInverse:   colors.gray[0],
  
  // Borders & Dividers
  border:  'rgba(0, 0, 0, 0.06)',
  border2: 'rgba(0, 0, 0, 0.04)',
  divider: 'rgba(0, 0, 0, 0.06)',
  
  // Overlays
  overlay:      'rgba(0, 0, 0, 0.45)',
  overlayLight: 'rgba(0, 0, 0, 0.25)',
  overlayDark:  'rgba(0, 0, 0, 0.65)',
  
  // Inputs
  inputBg:          colors.gray[100],
  inputBorder:      'rgba(0, 0, 0, 0.10)',
  inputBorderFocus: colors.sky[600],
  inputText:        colors.gray[900],
  inputPlaceholder: colors.gray[500],
  
  // Interactive States
  hover:    'rgba(33, 150, 243, 0.08)',
  pressed:  'rgba(33, 150, 243, 0.12)',
  disabled: colors.gray[400],
  
  // Status Bar
  statusBar: 'dark-content',
  
  // Shadows - Professional elevation system
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 12,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.10,
      shadowRadius: 24,
      elevation: 5,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.15,
      shadowRadius: 40,
      elevation: 8,
    },
  },
};

export const darkTheme = {
  primary:   colors.sky[400],
  secondary: colors.purple[400],
  accent:    colors.sky[400],
  
  success: colors.green[400],
  warning: colors.orange[400],
  danger:  colors.red[500],
  info:    colors.sky[400],
  
  sos:     colors.red[500],
  sosGlow: colors.red[400],
  
  background:  colors.dark[300],
  background2: colors.dark[200],
  background3: colors.dark[100],
  surface:     colors.dark[100],
  surface2:    colors.dark[50],
  card:        colors.dark[100],
  
  text:          colors.gray[50],
  textSecondary: colors.gray[500],
  textLight:     colors.gray[600],
  textMuted:     colors.gray[700],
  textInverse:   colors.gray[900],
  
  border:  'rgba(255, 255, 255, 0.08)',
  border2: 'rgba(255, 255, 255, 0.05)',
  divider: 'rgba(255, 255, 255, 0.07)',
  
  overlay:      'rgba(0, 0, 0, 0.65)',
  overlayLight: 'rgba(0, 0, 0, 0.45)',
  overlayDark:  'rgba(0, 0, 0, 0.80)',
  
  inputBg:          'rgba(255, 255, 255, 0.07)',
  inputBorder:      'rgba(255, 255, 255, 0.12)',
  inputBorderFocus: colors.sky[400],
  inputText:        colors.gray[50],
  inputPlaceholder: 'rgba(255, 255, 255, 0.28)',
  
  hover:    'rgba(56, 189, 248, 0.12)',
  pressed:  'rgba(56, 189, 248, 0.18)',
  disabled: colors.gray[700],
  
  statusBar: 'light-content',
  
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.15,
      shadowRadius: 3,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.30,
      shadowRadius: 16,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.40,
      shadowRadius: 32,
      elevation: 6,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.50,
      shadowRadius: 48,
      elevation: 10,
    },
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// SPACING - 4px base grid system
// ═══════════════════════════════════════════════════════════════════════════

export const spacing = {
  none: 0,
  xxs:  2,
  xs:   4,
  sm:   8,
  md:   16,
  lg:   24,
  xl:   32,
  xxl:  48,
  xxxl: 64,
  
  // Semantic spacing for specific use cases
  cardPadding: 18,
  screenPadding: 20,
  sectionGap: 24,
  itemGap: 12,
};

// ═══════════════════════════════════════════════════════════════════════════
// TYPOGRAPHY - Inter-based system
// ═══════════════════════════════════════════════════════════════════════════

export const typography = {
  // Font Sizes (aligned to 4px grid)
  size: {
    xxxs: 9,
    xxs:  10,
    xs:   11,
    sm:   13,
    md:   15,
    lg:   17,
    xl:   20,
    xxl:  24,
    xxxl: 30,
    display: 36,
  },
  
  // Font Weights
  weight: {
    regular:  '400',
    medium:   '500',
    semibold: '600',
    bold:     '700',
    extrabold:'800',
    black:    '900',
  },
  
  // Line Heights (relative)
  lineHeight: {
    tight:   1.2,
    normal:  1.5,
    relaxed: 1.6,
    loose:   1.8,
  },
  
  // Letter Spacing
  letterSpacing: {
    tighter: -0.8,
    tight:   -0.4,
    normal:  0,
    wide:    0.5,
    wider:   1.5,
    widest:  2,
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// BORDER RADIUS - Rounded corners system
// ═══════════════════════════════════════════════════════════════════════════

export const borderRadius = {
  none: 0,
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  xxxl: 28,
  full: 9999,
  
  // Component-specific
  button:  16,
  card:    20,
  input:   14,
  badge:   99,
  modal:   28,
  avatar:  14,
};

// ═══════════════════════════════════════════════════════════════════════════
// LAYOUT - Professional spacing & sizing
// ═══════════════════════════════════════════════════════════════════════════

export const layout = {
  // Screen padding
  screenHorizontal: 20,
  screenVertical: 24,
  
  // Component heights
  buttonHeight: {
    sm: 40,
    md: 52,
    lg: 56,
  },
  
  inputHeight: {
    sm: 44,
    md: 52,
    lg: 60,
  },
  
  headerHeight: 80,
  tabBarHeight: 66,
  
  // SOS Button
  sosButton: {
    size: 148,
    ringOuter: 220,
    ringInner: 188,
  },
  
  // Avatar sizes
  avatar: {
    xs: 32,
    sm: 40,
    md: 50,
    lg: 64,
    xl: 80,
  },
  
  // Icon sizes
  icon: {
    xs: 16,
    sm: 20,
    md: 24,
    lg: 32,
    xl: 40,
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// ANIMATIONS - Consistent timing & easing
// ═══════════════════════════════════════════════════════════════════════════

export const animation = {
  duration: {
    instant: 0,
    fast:    150,
    normal:  250,
    slow:    350,
    slower:  500,
  },
  
  // Timing functions (for React Native Animated)
  easing: {
    // Use these with Easing from 'react-native'
    ease:    'ease',
    easeIn:  'ease-in',
    easeOut: 'ease-out',
    linear:  'linear',
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// COMPONENT STYLES - Reusable style objects
// ═══════════════════════════════════════════════════════════════════════════

export const componentStyles = {
  // Section Headers
  sectionHeader: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.letterSpacing.widest,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  
  // Card Title
  cardTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
    marginBottom: spacing.xs,
    paddingLeft: spacing.sm,
  },
  
  // Card Description
  cardDescription: {
    fontSize: typography.size.sm,
    lineHeight: 20,
    marginBottom: spacing.sm,
    paddingLeft: spacing.sm,
  },
  
  // Badge
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.badge,
    fontSize: typography.size.xxs,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.letterSpacing.wide,
  },
  
  // Screen Header
  screenHeader: {
    title: {
      fontSize: typography.size.xxl,
      fontWeight: typography.weight.extrabold,
      letterSpacing: typography.letterSpacing.tight,
      marginBottom: spacing.xs,
    },
    subtitle: {
      fontSize: typography.size.sm,
      marginTop: spacing.xs / 2,
    },
  },
  
  // Auth Screens
  authTitle: {
    fontSize: typography.size.xxxl,
    fontWeight: typography.weight.black,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  
  authSubtitle: {
    fontSize: typography.size.md,
    letterSpacing: typography.letterSpacing.normal,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORT DEFAULT
// ═══════════════════════════════════════════════════════════════════════════

export const designSystem = {
  colors,
  lightTheme,
  darkTheme,
  spacing,
  typography,
  borderRadius,
  layout,
  animation,
  componentStyles,
};

export default designSystem;
