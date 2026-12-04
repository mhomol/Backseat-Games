import { Gesture } from 'react-native-gesture-handler';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MAP_MAX_SCALE, MAP_MIN_SCALE } from '@/puzzles/pieceTheUsa';

export function usePuzzleCamera() {
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const pinchStart = useSharedValue(1);
  const panStartX = useSharedValue(0);
  const panStartY = useSharedValue(0);

  const resetZoom = () => {
    scale.value = withTiming(1);
    translateX.value = withTiming(0);
    translateY.value = withTiming(0);
  };

  const applyFit = (next: { scale: number; translateX: number; translateY: number }) => {
    scale.value = withTiming(next.scale);
    translateX.value = withTiming(next.translateX);
    translateY.value = withTiming(next.translateY);
  };

  const pinch = Gesture.Pinch()
    .onBegin(() => {
      pinchStart.value = scale.value;
    })
    .onUpdate((event) => {
      const next = Math.min(MAP_MAX_SCALE, Math.max(MAP_MIN_SCALE, pinchStart.value * event.scale));
      scale.value = next;
    });

  const pan = Gesture.Pan()
    .minPointers(2)
    .onBegin(() => {
      panStartX.value = translateX.value;
      panStartY.value = translateY.value;
    })
    .onUpdate((event) => {
      translateX.value = panStartX.value + event.translationX;
      translateY.value = panStartY.value + event.translationY;
    })
    .onEnd(() => {
      if (scale.value <= 1.02) {
        scale.value = withTiming(1);
        translateX.value = withTiming(0);
        translateY.value = withTiming(0);
      }
    });

  const cameraGesture = Gesture.Simultaneous(pinch, pan);

  const boardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return { scale, translateX, translateY, cameraGesture, boardStyle, resetZoom, applyFit };
}
