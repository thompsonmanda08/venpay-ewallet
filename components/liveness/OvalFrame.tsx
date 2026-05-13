import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Ellipse, Rect } from 'react-native-svg';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const OVAL_W = 240;
const OVAL_H = 320;
const SVG_W = OVAL_W + 8;
const SVG_H = OVAL_H + 8;
const CX = SVG_W / 2;
const CY = SVG_H / 2;

interface OvalFrameProps {
  ringColour: string;
  scanning: boolean;
}

export function OvalFrame({ ringColour, scanning }: OvalFrameProps) {
  const scanY = useSharedValue(CY - OVAL_H / 2);

  useEffect(() => {
    if (scanning) {
      scanY.value = CY - OVAL_H / 2;
      scanY.value = withRepeat(
        withTiming(CY + OVAL_H / 2, {
          duration: 1800,
          easing: Easing.linear,
        }),
        -1,
        false,
      );
    } else {
      cancelAnimation(scanY);
    }
  }, [scanning]);

  const animatedScanProps = useAnimatedProps(() => ({
    y: scanY.value,
  }));

  return (
    <View style={styles.container}>
      <Svg width={SVG_W} height={SVG_H}>
        <Defs>
          <ClipPath id="ovalClip">
            <Ellipse
              cx={CX}
              cy={CY}
              rx={OVAL_W / 2 - 4}
              ry={OVAL_H / 2 - 4}
            />
          </ClipPath>
        </Defs>
        <Ellipse
          cx={CX}
          cy={CY}
          rx={OVAL_W / 2}
          ry={OVAL_H / 2}
          stroke={ringColour}
          strokeWidth={3}
          fill="transparent"
        />
        <AnimatedRect
          x={CX - OVAL_W / 2 + 8}
          width={OVAL_W - 16}
          height={2}
          fill="rgba(255,255,255,0.85)"
          clipPath="url(#ovalClip)"
          animatedProps={animatedScanProps}
          opacity={scanning ? 1 : 0}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SVG_W,
    height: SVG_H,
  },
});
