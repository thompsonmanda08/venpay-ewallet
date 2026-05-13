import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface DirectionalArrowProps {
  direction: 'left' | 'right' | 'none';
}

export function DirectionalArrow({ direction }: DirectionalArrowProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (direction !== 'none') {
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 500 }),
          withTiming(1.0, { duration: 500 }),
        ),
        -1,
        true,
      );
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      cancelAnimation(scale);
      scale.value = 1;
    }
  }, [direction]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (direction === 'none') {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.arrow,
        direction === 'right' ? styles.right : styles.left,
        animStyle,
      ]}
    >
      {direction === 'right' ? (
        <ChevronRight size={32} color="#ffffff" />
      ) : (
        <ChevronLeft size={32} color="#ffffff" />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  arrow: {
    position: 'absolute',
    alignSelf: 'center',
  },
  left: { left: -48 },
  right: { right: -48 },
});
