import React from 'react';
import { Text, TextProps, View } from 'react-native';

import { cn } from '@/lib/utils';

type Common = {
  className?: string;
  style?: TextProps['style'];
  children?: React.ReactNode;
} & Omit<TextProps, 'children' | 'style'>;

/**
 * Editorial display serif. Use sparingly — page titles, hero numerals,
 * single-word moments. Fraunces variable, slight optical contrast.
 *
 * Line-heights are intentionally generous: Fraunces has tall ascenders that
 * RN's text layout will clip if leading is too tight.
 */
export const Display: React.FC<
  Common & { size?: 'xl' | 'lg' | 'md' | 'sm'; italic?: boolean; weight?: 'medium' | 'bold' }
> = ({ size = 'lg', italic = false, weight = 'medium', className, style, children, ...rest }) => {
  const sizeClass = {
    xl: 'text-[56px] leading-[72px]',
    lg: 'text-[40px] leading-[52px]',
    md: 'text-3xl leading-10',
    sm: 'text-2xl leading-8',
  }[size];

  const family = italic
    ? 'Fraunces_500Medium_Italic'
    : weight === 'bold'
      ? 'Fraunces_700Bold'
      : 'Fraunces_500Medium';

  return (
    <Text
      style={[{ fontFamily: family, letterSpacing: -0.8 }, style]}
      className={cn('text-foreground dark:text-dark-foreground', sizeClass, className)}
      {...rest}
    >
      {children}
    </Text>
  );
};

/**
 * Tabular-figure monetary readout. Designed for balances and amounts.
 *
 * Wrapped in a sized View so RN's strict text-box clipping cannot crop
 * Fraunces ascenders/descenders on hero/lg sizes.
 */
export const Money: React.FC<
  Common & {
    value: number | string;
    currency?: string;
    size?: 'hero' | 'lg' | 'md' | 'sm';
    showSign?: boolean;
    sign?: '+' | '-' | 'auto';
  }
> = ({
  value,
  currency = 'ZMW',
  size = 'md',
  showSign = false,
  sign = 'auto',
  className,
  style,
  ...rest
}) => {
  const numeric =
    typeof value === 'number' ? value : parseFloat(String(value)) || 0;
  const abs = Math.abs(numeric);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const resolvedSign =
    sign === 'auto'
      ? numeric < 0
        ? '-'
        : showSign && numeric > 0
          ? '+'
          : ''
      : showSign
        ? sign
        : '';

  const fontByStrength = {
    hero: 'Fraunces_500Medium',
    lg: 'PlusJakartaSans_700Bold',
    md: 'PlusJakartaSans_600SemiBold',
    sm: 'PlusJakartaSans_500Medium',
  } as const;

  const sizing = {
    hero: { fontSize: 52, lineHeight: 72, padY: 6 },
    lg: { fontSize: 28, lineHeight: 40, padY: 4 },
    md: { fontSize: 20, lineHeight: 30, padY: 2 },
    sm: { fontSize: 15, lineHeight: 22, padY: 0 },
  }[size];

  const currencyConfig = {
    hero: { fontSize: 14, marginRight: 8 },
    lg: { fontSize: 11, marginRight: 6 },
    md: { fontSize: 10, marginRight: 6 },
    sm: { fontSize: 10, marginRight: 4 },
  }[size];

  return (
    <View
      style={{ paddingVertical: sizing.padY }}
      className={cn('self-start', className)}
    >
      <Text
        allowFontScaling={false}
        style={[
          {
            fontFamily: fontByStrength[size],
            fontVariant: ['tabular-nums'],
            letterSpacing: size === 'hero' ? -1 : -0.3,
            fontSize: sizing.fontSize,
            lineHeight: sizing.lineHeight,
            includeFontPadding: false,
          },
          style,
        ]}
        className="text-foreground dark:text-dark-foreground"
        {...rest}
      >
        <Text
          allowFontScaling={false}
          style={{
            fontFamily: 'PlusJakartaSans_600SemiBold',
            letterSpacing: 1.5,
            fontSize: currencyConfig.fontSize,
            marginRight: currencyConfig.marginRight,
            textTransform: 'uppercase',
          }}
          className="text-muted-foreground dark:text-dark-muted-foreground"
        >
          {currency}
          {'  '}
        </Text>
        {resolvedSign}
        {formatted}
      </Text>
    </View>
  );
};

/**
 * Small caps eyebrow text — section labels, kicker headings.
 */
export const Eyebrow: React.FC<Common> = ({ className, style, children, ...rest }) => (
  <Text
    style={[
      { fontFamily: 'PlusJakartaSans_600SemiBold', letterSpacing: 1.5 },
      style,
    ]}
    className={cn(
      'text-[11px] uppercase text-muted-foreground dark:text-dark-muted-foreground',
      className,
    )}
    {...rest}
  >
    {children}
  </Text>
);

export const Body: React.FC<
  Common & { weight?: 'regular' | 'medium' | 'semibold' | 'bold'; size?: 'xs' | 'sm' | 'md' | 'lg' }
> = ({ weight = 'regular', size = 'md', className, style, children, ...rest }) => {
  const family = {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semibold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
  }[weight];

  const sizeClass = {
    xs: 'text-xs leading-5',
    sm: 'text-sm leading-5',
    md: 'text-base leading-6',
    lg: 'text-lg leading-7',
  }[size];

  return (
    <Text
      style={[{ fontFamily: family }, style]}
      className={cn(
        'text-foreground dark:text-dark-foreground',
        sizeClass,
        className,
      )}
      {...rest}
    >
      {children}
    </Text>
  );
};
