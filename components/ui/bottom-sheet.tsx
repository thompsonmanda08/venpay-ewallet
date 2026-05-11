import { X } from 'lucide-react-native';
import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '@/components/providers/theme-provider';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface BottomSheetProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  snapPoints?: string[];
}

const BottomSheet = forwardRef<any, BottomSheetProps>(
  ({ children, isOpen, onClose, snapPoints = ['55%', '92%'] }, ref) => {
    const { palette } = useTheme();
    const converted = snapPoints.map((p) => {
      if (typeof p === 'string' && p.endsWith('%')) {
        return SCREEN_HEIGHT * (parseInt(p.slice(0, -1), 10) / 100);
      }
      return 320;
    });

    const translateY = useSharedValue(SCREEN_HEIGHT);
    const context = useSharedValue({ y: 0 });
    const active = useSharedValue(false);
    const activeSnap = useSharedValue(0);

    const smallest = Math.min(...converted);

    useImperativeHandle(ref, () => ({
      scrollTo: (destination: number) => {
        'worklet';
        active.value = destination !== 0;
        translateY.value = withSpring(destination, { damping: 50 });
      },
      isActive: () => active.value,
    }));

    useEffect(() => {
      if (isOpen) {
        translateY.value = withSpring(SCREEN_HEIGHT - smallest, { damping: 50 });
        active.value = true;
        activeSnap.value = 0;
      } else {
        translateY.value = withSpring(SCREEN_HEIGHT, { damping: 50 });
        active.value = false;
      }
    }, [isOpen]);

    const gesture = Gesture.Pan()
      .onStart(() => {
        context.value = { y: translateY.value };
      })
      .onUpdate((e) => {
        translateY.value = Math.max(
          e.translationY + context.value.y,
          SCREEN_HEIGHT - converted[converted.length - 1],
        );
      })
      .onEnd((e) => {
        let dest = SCREEN_HEIGHT;
        let nextSnap = -1;

        if (e.velocityY > 500) {
          if (activeSnap.value > 0) {
            dest = SCREEN_HEIGHT - converted[activeSnap.value - 1];
            nextSnap = activeSnap.value - 1;
          } else {
            dest = SCREEN_HEIGHT;
            nextSnap = -1;
          }
        } else if (e.velocityY < -500) {
          if (activeSnap.value < converted.length - 1) {
            dest = SCREEN_HEIGHT - converted[activeSnap.value + 1];
            nextSnap = activeSnap.value + 1;
          } else {
            dest = SCREEN_HEIGHT - converted[converted.length - 1];
            nextSnap = converted.length - 1;
          }
        } else {
          let minDistance = Number.MAX_VALUE;
          converted.forEach((snap, idx) => {
            const distance = Math.abs(translateY.value - (SCREEN_HEIGHT - snap));
            if (distance < minDistance) {
              minDistance = distance;
              dest = SCREEN_HEIGHT - snap;
              nextSnap = idx;
            }
          });
          if (Math.abs(translateY.value - SCREEN_HEIGHT) < minDistance) {
            dest = SCREEN_HEIGHT;
            nextSnap = -1;
          }
        }

        if (dest === SCREEN_HEIGHT) {
          activeSnap.value = -1;
          active.value = false;
          runOnJS(onClose)();
        } else {
          activeSnap.value = nextSnap;
          active.value = true;
        }

        translateY.value = withSpring(dest, { damping: 50 });
      });

    const sheetStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.value }],
    }));

    const backdropStyle = useAnimatedStyle(() => {
      const opacity = interpolate(
        translateY.value,
        [SCREEN_HEIGHT, SCREEN_HEIGHT - smallest],
        [0, 0.45],
        Extrapolation.CLAMP,
      );
      return {
        opacity,
        display: opacity === 0 ? 'none' : 'flex',
      };
    });

    return (
      <>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: '#1F1611' },
            backdropStyle,
          ]}
        >
          <Pressable style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>

        <GestureDetector gesture={gesture}>
          <Animated.View
            style={[
              {
                position: 'absolute',
                top: 0,
                height: SCREEN_HEIGHT,
                width: '100%',
                borderTopLeftRadius: 36,
                borderTopRightRadius: 36,
                backgroundColor: palette.background,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderColor: palette.border,
                zIndex: 1000,
                overflow: 'hidden',
              },
              sheetStyle,
            ]}
          >
            <View className="items-center pt-3">
              <View className="h-1 w-12 rounded-full bg-hairline dark:bg-dark-hairline" />
            </View>
            <View className="flex-row justify-end px-4 pt-2">
              <Pressable
                onPress={onClose}
                className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
              >
                <X size={16} color={palette.foreground} />
              </Pressable>
            </View>
            <View className="flex-1 px-5">{children}</View>
          </Animated.View>
        </GestureDetector>
      </>
    );
  },
);

BottomSheet.displayName = 'BottomSheet';

export default BottomSheet;
