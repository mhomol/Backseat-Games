import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { BigButton } from '@/components/BigButton';
import { ContentCapsule } from '@/components/brand/ContentCapsule';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { DraggablePuzzlePiece } from '@/components/puzzles/DraggablePuzzlePiece';
import { usaContiguousBoard, usaPieceImageByCode } from '@/data/usaContiguousImages';
import { USA_CONTIGUOUS_SLOTS, USA_MAP_HEIGHT, USA_MAP_WIDTH } from '@/data/usaContiguousMap';
import { useElapsedTimer } from '@/hooks/useElapsedTimer';
import { usePuzzleCamera } from '@/hooks/usePuzzleCamera';
import {
  boardLayoutHeight,
  fitTransform,
  isMapSolved,
  northeastBounds,
} from '@/puzzles/pieceTheUsa';
import {
  bringToFront,
  scatterPosition,
  USA_SNAP_PT,
  zIndicesSmallOnTop,
} from '@/puzzles/dragLock';
import { playClaimFeedback, playWinFeedback } from '@/services/feedback';
import { borders, colors, fonts, radii, spacing } from '@/theme';

type PieceLayout = {
  code: string;
  startX: number;
  startY: number;
  homeX: number;
  homeY: number;
  width: number;
  height: number;
};

function slotLayout(slot: (typeof USA_CONTIGUOUS_SLOTS)[number], boardWidth: number, boardHeight: number) {
  return {
    homeX: (slot.x / USA_MAP_WIDTH) * boardWidth,
    homeY: (slot.y / USA_MAP_HEIGHT) * boardHeight,
    width: (slot.width / USA_MAP_WIDTH) * boardWidth,
    height: (slot.height / USA_MAP_HEIGHT) * boardHeight,
  };
}

function scatterLayouts(boardWidth: number, boardHeight: number, random: () => number): PieceLayout[] {
  const playground = { width: boardWidth, height: boardHeight };
  return USA_CONTIGUOUS_SLOTS.map((slot) => {
    const sized = slotLayout(slot, boardWidth, boardHeight);
    const start = scatterPosition(
      sized,
      playground,
      { x: sized.homeX, y: sized.homeY },
      USA_SNAP_PT * 1.5,
      random,
    );
    return { code: slot.code, startX: start.x, startY: start.y, ...sized };
  });
}

export default function PieceTheUsaScreen() {
  const [placed, setPlaced] = useState<Set<string>>(() => new Set());
  const [boardWidth, setBoardWidth] = useState(0);
  const [scatterSeed, setScatterSeed] = useState(1);
  const [zIndices, setZIndices] = useState<number[]>([]);
  const timer = useElapsedTimer();
  const camera = usePuzzleCamera();
  const solved = isMapSolved(placed);
  const boardHeight = boardWidth > 0 ? boardLayoutHeight(boardWidth) : 0;

  const layouts = useMemo(() => {
    if (boardWidth <= 0 || boardHeight <= 0) {
      return [];
    }
    let seed = scatterSeed >>> 0;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    return scatterLayouts(boardWidth, boardHeight, random);
  }, [boardWidth, boardHeight, scatterSeed]);

  const areaList = useMemo(() => USA_CONTIGUOUS_SLOTS.map((slot) => slot.area), []);

  const restart = () => {
    timer.reset();
    setPlaced(new Set());
    setScatterSeed((current) => current + 1);
    setZIndices(zIndicesSmallOnTop(areaList));
    camera.resetZoom();
  };

  const zoomNortheast = () => {
    if (boardWidth <= 0 || boardHeight <= 0) {
      return;
    }
    camera.applyFit(fitTransform(northeastBounds(), boardWidth, boardHeight));
  };

  const lockPiece = (code: string) => {
    if (placed.has(code) || solved) {
      return;
    }
    const next = new Set(placed);
    next.add(code);
    setPlaced(next);
    if (isMapSolved(next)) {
      timer.stop();
      void playWinFeedback();
    } else {
      void playClaimFeedback();
    }
  };

  const pickUp = (index: number) => {
    timer.start();
    setZIndices((current) => {
      const base = current.length === layouts.length ? current : zIndicesSmallOnTop(areaList);
      return bringToFront(base, index);
    });
  };

  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.status}>
        {solved
          ? `You pieced the USA · ${timer.label}`
          : `Drag each state onto the map · ${timer.label} · ${placed.size}/48`}
      </OnSkyText>
      <View style={styles.zoomRow}>
        <Pressable accessibilityRole="button" onPress={camera.resetZoom} style={styles.zoomChip}>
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
            setZIndices(zIndicesSmallOnTop(areaList));
          }
        }}
      >
        {boardWidth > 0 ? (
          <GestureDetector gesture={camera.cameraGesture}>
            <Animated.View style={[{ width: boardWidth, height: boardHeight }, camera.boardStyle]}>
              <Image
                source={usaContiguousBoard}
                style={{ width: boardWidth, height: boardHeight }}
                resizeMode="stretch"
                accessibilityLabel="United States silhouette"
              />
              {USA_CONTIGUOUS_SLOTS.filter((slot) => placed.has(slot.code)).map((slot) => {
                const piece = usaPieceImageByCode[slot.code];
                if (!piece) {
                  return null;
                }
                const sized = slotLayout(slot, boardWidth, boardHeight);
                return (
                  <Image
                    key={slot.code}
                    source={piece}
                    resizeMode="stretch"
                    accessibilityIgnoresInvertColors
                    style={{
                      position: 'absolute',
                      left: sized.homeX,
                      top: sized.homeY,
                      width: sized.width,
                      height: sized.height,
                      zIndex: 0,
                    }}
                  />
                );
              })}
              {layouts.map((layout, index) => {
                if (placed.has(layout.code) || solved) {
                  return null;
                }
                const piece = usaPieceImageByCode[layout.code];
                if (!piece) {
                  return null;
                }
                return (
                  <DraggablePuzzlePiece
                    key={`${layout.code}-${scatterSeed}`}
                    startX={layout.startX}
                    startY={layout.startY}
                    homeX={layout.homeX}
                    homeY={layout.homeY}
                    snapPt={USA_SNAP_PT}
                    scale={camera.scale}
                    zIndex={zIndices[index] ?? index + 1}
                    onPickUp={() => {
                      pickUp(index);
                    }}
                    onLock={() => {
                      lockPiece(layout.code);
                    }}
                  >
                    <Image
                      source={piece}
                      resizeMode="stretch"
                      accessibilityIgnoresInvertColors
                      accessibilityLabel="Map piece"
                      style={{ width: layout.width, height: layout.height }}
                    />
                  </DraggablePuzzlePiece>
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
      ) : null}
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
