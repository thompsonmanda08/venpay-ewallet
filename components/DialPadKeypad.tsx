import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import React, { Dispatch } from 'react';
import { Feather } from '@expo/vector-icons';
import { set } from 'react-hook-form';

const DialpadKeypad = ({
  dialPadContent,
  pinLength,
  code,
  setCode,
  navigation,
  dialPadSize,
  dialPadTextSize,
  onComplete,
}: {
  dialPadContent: (number | string)[];
  pinLength: number;
  code: number[];
  setCode: Dispatch<React.SetStateAction<number[]>>;
  navigation: any;
  dialPadSize: number;
  dialPadTextSize: number;
  onComplete: (code: number[]) => void;
}) => {
  return (
    <FlatList
      data={dialPadContent}
      numColumns={3} // set number of columns
      keyExtractor={(_, index) => index.toString()}
      renderItem={({ item }) => {
        return (
          <TouchableOpacity
            disabled={item === ''} // make the empty space on the dialpad content unclickable
            onPress={() => {
              if (item === 'X') {
                setCode((prev) => prev.slice(0, -1));
              } else {
                setCode((prev: number[]) => {
                  const newCode = [...prev, Number(item)];

                  // Only call onComplete when we reach the pin length
                  if (newCode.length === pinLength) {
                    // Use setTimeout to ensure state update happens first
                    setTimeout(() => onComplete(newCode), 10);
                  }

                  return newCode;
                });
              }
            }}
          >
            <View
              style={[
                {
                  backgroundColor: item === '' ? 'transparent' : '#fff',
                  width: dialPadSize,
                  height: dialPadSize,
                },
                styles.dialPadContainer,
              ]}
            >
              {item === 'X' ? (
                <Feather name="delete" size={dialPadTextSize} color="#3F1D38" />
              ) : (
                <Text
                  style={[{ fontSize: dialPadTextSize }, styles.dialPadText]}
                >
                  {item}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        );
      }}
    />
  );
};

export default DialpadKeypad;

const styles = StyleSheet.create({
  dialPadContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    margin: 10,
    borderRadius: 50,
    borderColor: 'transparent',
  },
  dialPadText: {
    color: '#3F1D38',
    fontFamily: 'WorkSans_400Regular',
  },
});
