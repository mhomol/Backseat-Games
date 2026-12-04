import { useEffect, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { PIECE_HIT_SLOP_PT } from '@/puzzles/dragLock';

type DraggablePuzzlePieceProps = {
  startX: number;
  startY: number;
  homeX: number;
  homeY: number;
  snapPt: number;
  scale: SharedValue<number>;
  zIndex: number;
  onPickUp: () => void;
  onLock: () => void;
  children: ReactNode;
};

export function DraggablePuzzlePiece({
  startX,
  startY,
  homeX,
  homeY,
  snapPt,
  scale,
  zIndex,
  onPickUp,
  onLock,
  children,
}: DraggablePuzzlePieceProps) {
  const x = useSharedValue(startX);
  const y = useSharedValue(startY);
  const dragStartX = useSharedValue(startX);
  const dragStartY = useSharedValue(startY);

  useEffect(() => {
    x.value = withTiming(startX, { duration: 280 });
    y.value = withTiming(startY, { duration: 280 });
  }, [startX, startY, x, y]);

  const pan = Gesture.Pan()
    .maxPointers(1)
    .onBegin(() => {
      dragStartX.value = x.value;
      dragStartY.value = y.value;
      runOnJS(onPickUp)();
    })
    .onUpdate((event) => {
      const zoom = scale.value > 0.001 ? scale.value : 1;
      x.value = dragStartX.value + event.translationX / zoom;
      y.value = dragStartY.value + event.translationY / zoom;
    })
    .onEnd(() => {
      const zoom = scale.value > 0.001 ? scale.value : 1;
      const snapBoard = snapPt / zoom;
      const dx = x.value - homeX;
      const dy = y.value - homeY;
      if (Math.hypot(dx, dy) <= snapBoard) {
        x.value = withTiming(homeX, { duration: 140 });
        y.value = withTiming(homeY, { duration: 140 }, (finished) => {
          if (finished) {
            runOnJS(onLock)();
          }
        });
      }
    });

  const style = useAnimatedStyle(() => {
    const zoom = scale.value > 0.001 ? scale.value : 1;
    const pad = PIECE_HIT_SLOP_PT / zoom;
    return {
      position: 'absolute' as const,
      left: x.value - pad,
      top: y.value - pad,
      padding: pad,
      zIndex,
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={style}>
        <Animated.View style={styles.visual}>{children}</Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  visual: {
    alignSelf: 'flex-start',
  },
});
