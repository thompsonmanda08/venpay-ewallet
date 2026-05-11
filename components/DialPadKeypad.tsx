import { Delete } from 'lucide-react-native';
import React, { Dispatch } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { useTheme } from '@/components/providers/theme-provider';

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
      columnWrapperStyle={{ gap: 14 }}
      ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
      renderItem={({ item }) => {
        const isEmpty = item === '';
        const isDelete = item === 'X';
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
              borderWidth: isEmpty ? 0 : 1,
              borderColor: palette.border,
              opacity: isEmpty ? 0 : 1,
            })}
          >
            {isDelete ? (
              <Delete size={dialPadTextSize * 0.7} color={palette.foreground} />
            ) : (
              <Text
                style={{
                  fontFamily: 'Fraunces_500Medium',
                  fontSize: dialPadTextSize,
                  color: palette.foreground,
                  letterSpacing: -1,
                }}
              >
                {item}
              </Text>
            )}
          </Pressable>
        );
      }}
    />
  );
};

export default DialpadKeypad;
