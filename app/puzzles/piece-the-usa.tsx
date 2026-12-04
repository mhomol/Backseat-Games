import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { BigButton } from '@/components/BigButton';
import { ContentCapsule } from '@/components/brand/ContentCapsule';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { usaContiguousBoard, usaPieceImageByCode } from '@/data/usaContiguousImages';
import { USA_CONTIGUOUS_SLOTS, USA_MAP_HEIGHT, USA_MAP_WIDTH } from '@/data/usaContiguousMap';
import { useElapsedTimer } from '@/hooks/useElapsedTimer';
import {
  boardLayoutHeight,
  fitTransform,
  hitPadImagePx,
  hitTestSlot,
  isMapSolved,
  MAP_MAX_SCALE,
  MAP_MIN_SCALE,
  northeastBounds,
  placePiece,
  trayOrder,
  viewToImage,
} from '@/puzzles/pieceTheUsa';
import {
  playClaimFeedback,
  playInvalidFeedback,
  playTapFeedback,
  playWinFeedback,
} from '@/services/feedback';
import { borders, colors, fonts, radii, spacing } from '@/theme';

const TRAY_ORDER = trayOrder();

export default function PieceTheUsaScreen() {
  const [placed, setPlaced] = useState<Set<string>>(() => new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [boardWidth, setBoardWidth] = useState(0);
  const timer = useElapsedTimer();
  const solved = isMapSolved(placed);
  const boardHeight = boardWidth > 0 ? boardLayoutHeight(boardWidth) : 0;
  const remaining = useMemo(
    () => TRAY_ORDER.filter((code) => !placed.has(code)),
    [placed],
  );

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

  const zoomNortheast = () => {
    if (boardWidth <= 0 || boardHeight <= 0) {
      return;
    }
    const fitted = fitTransform(northeastBounds(), boardWidth, boardHeight);
    scale.value = withTiming(fitted.scale);
    translateX.value = withTiming(fitted.translateX);
    translateY.value = withTiming(fitted.translateY);
  };

  const restart = () => {
    timer.reset();
    setPlaced(new Set());
    setSelected(null);
    resetZoom();
  };

  const handleBoardTap = (viewX: number, viewY: number, nextScale: number, tx: number, ty: number) => {
    if (solved || boardWidth <= 0 || boardHeight <= 0) {
      return;
    }
    timer.start();
    if (!selected) {
      return;
    }
    const image = viewToImage(viewX, viewY, boardWidth, boardHeight, nextScale, tx, ty);
    const unfilled = USA_CONTIGUOUS_SLOTS.filter((slot) => !placed.has(slot.code));
    const pad = hitPadImagePx(boardWidth, nextScale);
    const slot = hitTestSlot(image.x, image.y, unfilled, pad);
    if (!slot) {
      void playInvalidFeedback();
      return;
    }
    const result = placePiece(placed, selected, slot.code);
    if (!result.ok) {
      void playInvalidFeedback();
      setSelected(null);
      return;
    }
    setPlaced(result.placed);
    setSelected(null);
    if (isMapSolved(result.placed)) {
      timer.stop();
      void playWinFeedback();
    } else {
      void playClaimFeedback();
    }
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
    .minDistance(12)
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

  const tap = Gesture.Tap().onEnd((event) => {
    runOnJS(handleBoardTap)(event.x, event.y, scale.value, translateX.value, translateY.value);
  });

  const boardGesture = Gesture.Exclusive(tap, Gesture.Simultaneous(pinch, pan));

  const boardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.status}>
        {solved
          ? `You pieced the USA · ${timer.label}`
          : `Tap a piece, then its place · ${timer.label} · ${placed.size}/48`}
      </OnSkyText>
      <View style={styles.zoomRow}>
        <Pressable accessibilityRole="button" onPress={resetZoom} style={styles.zoomChip}>
          <Text style={styles.zoomLabel}>Whole map</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={zoomNortheast} style={styles.zoomChip}>
          <Text style={styles.zoomLabel}>Northeast</Text>
        </Pressable>
      </View>
      <View
        style={styles.viewport}
        onLayout={(event) => {
          const width = event.nativeEvent.layout.width;
          if (width > 0 && Math.abs(width - boardWidth) > 0.5) {
            setBoardWidth(width);
          }
        }}
      >
        {boardWidth > 0 ? (
          <GestureDetector gesture={boardGesture}>
            <Animated.View style={[{ width: boardWidth, height: boardHeight }, boardStyle]}>
              <Image
                source={usaContiguousBoard}
                style={{ width: boardWidth, height: boardHeight }}
                resizeMode="stretch"
                accessibilityLabel="United States map with empty state outlines"
              />
              {USA_CONTIGUOUS_SLOTS.filter((slot) => placed.has(slot.code)).map((slot) => {
                const piece = usaPieceImageByCode[slot.code];
                if (!piece) {
                  return null;
                }
                return (
                  <Image
                    key={slot.code}
                    source={piece}
                    resizeMode="stretch"
                    accessibilityIgnoresInvertColors
                    style={{
                      position: 'absolute',
                      left: (slot.x / USA_MAP_WIDTH) * boardWidth,
                      top: (slot.y / USA_MAP_HEIGHT) * boardHeight,
                      width: (slot.width / USA_MAP_WIDTH) * boardWidth,
                      height: (slot.height / USA_MAP_HEIGHT) * boardHeight,
                    }}
                  />
                );
              })}
            </Animated.View>
          </GestureDetector>
        ) : null}
      </View>
      {solved ? (
        <ContentCapsule style={styles.doneCard}>
          <Text style={styles.doneTitle}>You pieced the USA!</Text>
          <Text style={styles.doneBody}>
            You finished in {timer.label}. Pass the phone and try for a faster map.
          </Text>
          <BigButton label="Play again" onPress={restart} variant="accent" />
          <BigButton
            label="Back to puzzles"
            onPress={() => {
              router.back();
            }}
            variant="secondary"
          />
        </ContentCapsule>
      ) : (
        <ScrollView
          horizontal
          style={styles.tray}
          contentContainerStyle={styles.trayContent}
          showsHorizontalScrollIndicator={false}
        >
          {remaining.map((code) => {
            const slot = USA_CONTIGUOUS_SLOTS.find((item) => item.code === code);
            const piece = usaPieceImageByCode[code];
            if (!slot || !piece) {
              return null;
            }
            return (
              <Pressable
                key={code}
                accessibilityRole="button"
                accessibilityLabel="Map piece"
                onPress={() => {
                  timer.start();
                  setSelected((current) => (current === code ? null : code));
                  void playTapFeedback();
                }}
                style={[styles.trayPiece, selected === code && styles.trayPieceSelected]}
              >
                <Image source={piece} style={styles.trayImage} resizeMode="contain" accessibilityIgnoresInvertColors />
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </SceneryScreenFrame>
  );
}

const styles = StyleSheet.create({
  status: {
    fontFamily: fonts.display,
    fontSize: 16,
    marginBottom: spacing.sm,
  },
  zoomRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  zoomChip: {
    backgroundColor: colors.cream,
    borderWidth: borders.thick,
    borderColor: colors.roadGrayLight,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  zoomLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.roadGray,
  },
  viewport: {
    width: '100%',
    flexGrow: 1,
    minHeight: 180,
    overflow: 'hidden',
    borderRadius: radii.md,
    marginBottom: spacing.sm,
  },
  tray: {
    maxHeight: 96,
    flexGrow: 0,
  },
  trayContent: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
    alignItems: 'center',
  },
  trayPiece: {
    width: 72,
    height: 72,
    backgroundColor: colors.cream,
    borderWidth: borders.thick,
    borderColor: colors.roadGrayLight,
    borderRadius: radii.md,
    padding: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trayPieceSelected: {
    borderColor: colors.sunnyYellow,
  },
  trayImage: {
    width: '100%',
    height: '100%',
  },
  doneCard: {
    gap: spacing.md,
  },
  doneTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 24,
    color: colors.roadGray,
    textAlign: 'center',
  },
  doneBody: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.roadGray,
    textAlign: 'center',
    lineHeight: 22,
  },
});
