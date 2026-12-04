import { useEffect } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  USA_LOCK_TINT_MS,
  USA_LOCKED_SWATCH_BY_CODE,
  USA_LOOSE_FILL,
  USA_LOOSE_STROKE,
} from '@/puzzles/usaLockedColors';

type UsaMapPieceProps = {
  code: string;
  source: ImageSourcePropType;
  width: number;
  height: number;
  locked: boolean;
};

const BORDER_PAD = 2;

export function UsaMapPiece({ code, source, width, height, locked }: UsaMapPieceProps) {
  const swatch = USA_LOCKED_SWATCH_BY_CODE[code];
  const lockedFill = swatch?.fill ?? USA_LOOSE_FILL;
  const lockedBorder = swatch?.border ?? USA_LOOSE_STROKE;
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!locked) {
      progress.value = 0;
      return;
    }
    progress.value = withTiming(1, { duration: USA_LOCK_TINT_MS });
  }, [locked, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    tintColor: interpolateColor(progress.value, [0, 1], [USA_LOOSE_FILL, lockedFill]),
  }));
  const borderStyle = useAnimatedStyle(() => ({
    tintColor: interpolateColor(progress.value, [0, 1], [USA_LOOSE_STROKE, lockedBorder]),
  }));

  if (!locked || !swatch) {
    return (
      <Image
        source={source}
        resizeMode="stretch"
        accessibilityIgnoresInvertColors
        accessibilityLabel="Map piece"
        style={{ width, height }}
      />
    );
  }

  return (
    <View style={{ width, height }}>
      <Animated.Image
        source={source}
        resizeMode="stretch"
        accessibilityIgnoresInvertColors
        style={[
          styles.border,
          {
            left: -BORDER_PAD,
            top: -BORDER_PAD,
            width: width + BORDER_PAD * 2,
            height: height + BORDER_PAD * 2,
          },
          borderStyle,
        ]}
      />
      <Animated.Image
        source={source}
        resizeMode="stretch"
        accessibilityIgnoresInvertColors
        accessibilityLabel="Placed state"
        style={[{ width, height }, fillStyle]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  border: {
    position: 'absolute',
  },
});
