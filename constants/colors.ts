/**
 * Soft Lux palette — warm oat (light) + warm olive-charcoal (dark).
 *
 * Primary stays coral `#E7625D` across both themes.
 * Dark surfaces now follow the HeroUI olive-charcoal scheme:
 *   bg #1b1b18 / surface #33322e / elevated #2a2926 / fg #ececec
 */

export const coral = {
  50: '#FEF1F0',
  100: '#FCDAD8',
  200: '#F8B6B3',
  300: '#F2918D',
  400: '#ED7672',
  500: '#E7625D',
  600: '#CA4842',
  700: '#9F3631',
  800: '#7B2925',
  900: '#5C211E',
  950: '#2F100E',
};

// Legacy alias — primary brand colour.
export const terracotta = coral;

export const ink = {
  50: '#EDEBF5',
  100: '#CDC6E5',
  200: '#9F94CC',
  300: '#6E60AD',
  400: '#463988',
  500: '#2A1F6E',
  600: '#1F1660',
  700: '#190F54',
  800: '#150A4D',
  900: '#120849',
  950: '#0A042E',
};

export const jade = {
  50: '#EFF6F2',
  100: '#DCEBE2',
  200: '#BBD6C7',
  300: '#92BBA6',
  400: '#699D85',
  500: '#4A7A65',
  600: '#3A6250',
  700: '#2F4F41',
  800: '#284036',
  900: '#22352D',
  950: '#101D19',
};

export const sand = {
  50: '#FCFAF6',
  100: '#FAF6F0',
  200: '#F4EDE3',
  300: '#EADFCC',
  400: '#D8C5A7',
  500: '#B59E7D',
  600: '#8E795C',
  700: '#6F5D45',
  800: '#534434',
  900: '#3A2F25',
  950: '#1F1611',
};

// ──────────────────────────────────────────────────────────────────────────
// LIGHT THEME — unchanged warm Soft Lux paper feel.
// ──────────────────────────────────────────────────────────────────────────
export const light = {
  background: '#FAF6F0',
  surface: '#F4EDE3',
  elevated: '#FFFFFF',
  foreground: '#1F1611',
  mutedForeground: '#776A5E',
  subtleForeground: '#A89580',
  border: '#E5D9C7',
  hairline: '#EFE7D7',
  overlay: 'rgba(31, 22, 17, 0.08)',
};

// ──────────────────────────────────────────────────────────────────────────
// DARK THEME — HeroUI warm olive-charcoal.
// ──────────────────────────────────────────────────────────────────────────
export const dark = {
  background: '#1b1b18',
  surface: '#33322e',
  elevated: '#2a2926',
  content3: '#3d3c37',
  content4: '#4a4944',
  foreground: '#ececec',
  mutedForeground: '#a3a299',
  subtleForeground: '#7c7b73',
  border: '#3a3935',
  hairline: '#2a2926',
  divider: '#3a3935',
  overlay: 'rgba(236, 236, 236, 0.06)',
};

export const semantic = {
  success: '#4A7A65',
  successSoft: '#DCEBE2',
  warning: '#D89A4A',
  warningSoft: '#FAEDD8',
  destructive: '#CA4842',
  destructiveSoft: '#FCDAD8',
  info: '#463988',
  infoSoft: '#CDC6E5',
};

/**
 * Flat surface bag for places that still expect the legacy `colors.*` API.
 * Mirrors the light theme.
 */
export const colors = {
  primary: coral[500],
  primaryDark: coral[700],
  secondary: ink[900],
  secondaryDark: ink[950],
  warning: semantic.warning,
  success: semantic.success,
  error: semantic.destructive,
  destructive: semantic.destructive,
  white: '#FFFFFF',
  black: '#000000',

  background: light.background,
  surface: light.surface,
  elevated: light.elevated,
  foreground: light.foreground,
  mutedForeground: light.mutedForeground,
  border: light.border,
  hairline: light.hairline,

  // Legacy aliases kept for migration ergonomics.
  card: light.elevated,
  text: light.foreground,
  textSecondary: light.mutedForeground,
  placeholder: light.subtleForeground,
  input: light.border,
  shadow: 'rgba(31, 22, 17, 0.04)',

  gray: sand,

  light,
  dark,
  coral,
  terracotta: coral,
  ink,
  jade,
  sand,
  semantic,
};

export const primary = coral;
export const secondary = ink;

export const getTransactionColor = (type: string) => {
  switch (type) {
    case 'deposit':
    case 'transfer_in':
    case 'refund':
    case 'top_up':
      return 'bg-jade-500';
    case 'withdrawal':
    case 'transfer_out':
    case 'payment':
    case 'fees':
      return 'bg-primary-500';
    default:
      return 'bg-sand-500';
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'text-jade-700 bg-jade-100';
    case 'pending':
      return 'text-amber-700 bg-amber-100';
    case 'failed':
      return 'text-destructive bg-primary-100';
    default:
      return 'text-sand-700 bg-sand-100';
  }
};
