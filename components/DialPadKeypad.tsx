import { Delete } from 'lucide-react-native';
import React, { Dispatch } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { useTheme } from '@/components/providers/theme-provider';

const SUB_LABELS: Record<number, string> = {
  2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL',
  6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ',
};

interface DialpadKeypadProps {
  dialPadContent: (number | string)[];
  pinLength: number;
  code: number[];
  setCode: Dispatch<React.SetStateAction<number[]>>;
  navigation?: any;
  dialPadSize: number;
  dialPadTextSize: number;
  onComplete: (code: number[]) => void;
}

const DialpadKeypad: React.FC<DialpadKeypadProps> = ({
  dialPadContent,
  pinLength,
  code,
  setCode,
  dialPadSize,
  dialPadTextSize,
  onComplete,
}) => {
  const { palette } = useTheme();

  return (
    <FlatList
      data={dialPadContent}
      numColumns={3}
      scrollEnabled={false}
      keyExtractor={(_, index) => index.toString()}
      contentContainerStyle={{ alignItems: 'center' }}
      columnWrapperStyle={{ gap: 20 }}
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      renderItem={({ item }) => {
        const isEmpty = item === '';
        const isDelete = item === 'X';
        const subLabel = typeof item === 'number' ? SUB_LABELS[item] : undefined;
        return (
          <Pressable
            disabled={isEmpty}
            onPress={() => {
              if (isDelete) {
                setCode((prev) => prev.slice(0, -1));
                return;
              }
              setCode((prev) => {
                const next = [...prev, Number(item)];
                if (next.length === pinLength) {
                  setTimeout(() => onComplete(next), 10);
                }
                return next;
              });
            }}
            style={({ pressed }) => ({
              width: dialPadSize,
              height: dialPadSize,
              borderRadius: dialPadSize / 2,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isEmpty
                ? 'transparent'
                : pressed
                  ? palette.surface
                  : palette.elevated,
              borderWidth: isEmpty ? 0 : 1.5,
              borderColor: palette.hairline,
              opacity: isEmpty ? 0 : 1,
            })}
          >
            {isDelete ? (
              <Delete size={dialPadTextSize * 0.85} color={palette.foreground} />
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Text
                  style={{
                    fontFamily: 'Fraunces_500Medium',
                    fontSize: dialPadTextSize,
                    color: palette.foreground,
                    letterSpacing: -0.5,
                    lineHeight: dialPadTextSize * 1.15,
                  }}
                >
                  {item}
                </Text>
                {subLabel ? (
                  <Text
                    style={{
                      fontFamily: 'PlusJakartaSans_500Medium',
                      fontSize: 8,
                      color: palette.mutedForeground,
                      letterSpacing: 1,
                      marginTop: 1,
                    }}
                  >
                    {subLabel}
                  </Text>
                ) : null}
              </View>
            )}
          </Pressable>
        );
      }}
    />
  );
};

export default DialpadKeypad;
