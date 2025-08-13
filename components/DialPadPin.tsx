import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { colors } from '@/constants/colors';

const DialpadPin = ({
  pinLength = 4,
  pinSize,
  code,
  dialPadContent,
}: {
  pinLength: number;
  pinSize: number;
  code: number[];
  dialPadContent: (number | string)[];
}) => {
  return (
    <View style={styles.dialPadPinContainer}>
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
              overflow: 'hidden',
              margin: 5,
            }}
          >
            <View
              style={[
                {
                  borderRadius: pinSize / 2,
                  borderColor: !isSelected ? colors.gray[200] : colors.primary,
                },
                styles.pinContentContainer,
              ]}
            >
              {isSelected && (
                <View
                  style={[
                    {
                      width: pinSize * 0.5,
                      height: pinSize * 0.5,
                      borderRadius: pinSize * 0.35,
                    },
                    styles.pinContent,
                  ]}
                />
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default DialpadPin;

const styles = StyleSheet.create({
  dialPadPinContainer: {
    flexDirection: 'row',
    marginBottom: 30,
    alignItems: 'flex-end',
  },
  pinContentContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinContent: {
    backgroundColor: '#5E454B',
  },
});
