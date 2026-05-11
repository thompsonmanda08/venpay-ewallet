import React from 'react';
import { View } from 'react-native';

import { useTheme } from '@/components/providers/theme-provider';

interface DialpadPinProps {
  pinLength?: number;
  pinSize?: number;
  code: number[];
  dialPadContent: (number | string)[];
}

const DialpadPin: React.FC<DialpadPinProps> = ({
  pinLength = 5,
  pinSize = 14,
  code,
  dialPadContent,
}) => {
  const { palette } = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
      }}
    >
      {Array.from({ length: pinLength }).map((_, index) => {
        const item = dialPadContent[index];
        const isSelected =
          typeof item === 'number' && code[index] !== undefined;
        return (
          <View
            key={index}
            style={{
              width: pinSize,
              height: pinSize,
              borderRadius: pinSize / 2,
              borderWidth: 1.5,
              borderColor: isSelected ? palette.primary : palette.border,
              backgroundColor: isSelected ? palette.primary : 'transparent',
            }}
          />
        );
      })}
    </View>
  );
};

export default DialpadPin;
