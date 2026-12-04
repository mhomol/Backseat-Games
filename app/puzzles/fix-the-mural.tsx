import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { ContentCapsule } from '@/components/brand/ContentCapsule';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { DraggablePuzzlePiece } from '@/components/puzzles/DraggablePuzzlePiece';
import { PinchZoomHint } from '@/components/puzzles/PinchZoomHint';
import { PuzzleWinCard } from '@/components/puzzles/PuzzleWinCard';
import { FixTheMuralDifficultySheet } from '@/components/FixTheMuralDifficultySheet';
import { plateByCode } from '@/data';
import { plateImageByCode } from '@/data/plateImages';
import { useElapsedTimer } from '@/hooks/useElapsedTimer';
import { usePuzzleCamera } from '@/hooks/usePuzzleCamera';
import {
  createMuralPuzzle,
  homeCol,
  homeRow,
  muralCellSize,
  muralGapForDifficulty,
  muralPieceCount,
  type MuralDifficulty,
  type MuralPuzzle,
} from '@/puzzles/fixTheMural';
import {
  bringToFront,
  gatherLooseStarts,
  MURAL_SNAP_PT,
  scatterPosition,
  visibleWorldRect,
  zIndicesSmallOnTop,
} from '@/puzzles/dragLock';
import { GATHER_PIECES_LABEL } from '@/puzzles/pinchZoomHint';
import {
  muralWinAnnouncement,
  muralWinHeadline,
  puzzleWinTimeLine,
} from '@/puzzles/puzzleWinCopy';
import { playClaimFeedback, playTapFeedback } from '@/services/feedback';
import { borders, colors, fonts, radii, spacing } from '@/theme';

type MuralPieceLayout = {
  home: number;
  startX: number;
  startY: number;
  homeX: number;
  homeY: number;
};

export default function FixTheMuralScreen() {
  const [puzzle, setPuzzle] = useState<MuralPuzzle | null>(null);
  const [locked, setLocked] = useState<Set<number>>(() => new Set());
  const [sheetOpen, setSheetOpen] = useState(true);
  const [boardWidth, setBoardWidth] = useState(0);
  const [playgroundHeight, setPlaygroundHeight] = useState(0);
  const [scatterSeed, setScatterSeed] = useState(1);
  const [gatherStarts, setGatherStarts] = useState<Record<string, { x: number; y: number }>>({});
  const [zIndices, setZIndices] = useState<number[]>([]);
  const timer = useElapsedTimer();
  const camera = usePuzzleCamera();

  const plate = puzzle ? plateByCode[puzzle.plateCode] : undefined;
  const plateImage = puzzle ? plateImageByCode[puzzle.plateCode] : undefined;
  const solved = puzzle ? locked.size >= muralPieceCount({ cols: puzzle.cols, rows: puzzle.rows }) : false;

  const cellMetrics = useMemo(() => {
    if (!puzzle || boardWidth <= 0) {
      return null;
    }
    return muralCellSize(boardWidth, puzzle.cols, puzzle.rows, muralGapForDifficulty('hard'));
  }, [boardWidth, puzzle]);

  const layouts = useMemo(() => {
    if (!puzzle || !cellMetrics || boardWidth <= 0 || playgroundHeight <= 0) {
      return [];
    }
    let seed = scatterSeed >>> 0;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    const playground = {
      width: boardWidth,
      height: Math.max(playgroundHeight, cellMetrics.boardHeight),
    };
    const count = muralPieceCount({ cols: puzzle.cols, rows: puzzle.rows });
    const pieces: MuralPieceLayout[] = [];
    for (let home = 0; home < count; home += 1) {
      const col = homeCol(home, puzzle.cols);
      const row = homeRow(home, puzzle.cols);
      const homeX = col * cellMetrics.cellWidth;
      const homeY = row * cellMetrics.cellHeight;
      const start = scatterPosition(
        { width: cellMetrics.cellWidth, height: cellMetrics.cellHeight },
        playground,
        { x: homeX, y: homeY },
        MURAL_SNAP_PT * 1.5,
        random,
      );
      pieces.push({ home, startX: start.x, startY: start.y, homeX, homeY });
    }
    return pieces.map((layout) => {
      const gathered = gatherStarts[String(layout.home)];
      if (!gathered) {
        return layout;
      }
      return { ...layout, startX: gathered.x, startY: gathered.y };
    });
  }, [boardWidth, cellMetrics, gatherStarts, playgroundHeight, puzzle, scatterSeed]);

  const startPuzzle = (nextDifficulty: MuralDifficulty) => {
    timer.reset();
    camera.resetZoom();
    const next = createMuralPuzzle(nextDifficulty);
    setPuzzle(next);
    setLocked(new Set());
    setScatterSeed((current) => current + 1);
    setGatherStarts({});
    const count = muralPieceCount({ cols: next.cols, rows: next.rows });
    setZIndices(zIndicesSmallOnTop(Array.from({ length: count }, () => 1)));
    setSheetOpen(false);
  };

  const lockPiece = (home: number) => {
    if (!puzzle || locked.has(home) || solved) {
      return;
    }
    const next = new Set(locked);
    next.add(home);
    setLocked(next);
    if (next.size >= muralPieceCount({ cols: puzzle.cols, rows: puzzle.rows })) {
      timer.stop();
    }
    void playClaimFeedback();
  };

  const gatherPieces = () => {
    if (!puzzle || !cellMetrics || solved || boardWidth <= 0 || playgroundHeight <= 0) {
      return;
    }
    const worldHeight = Math.max(playgroundHeight, cellMetrics.boardHeight);
    const view = visibleWorldRect({
      viewWidth: boardWidth,
      viewHeight: playgroundHeight,
      worldWidth: boardWidth,
      worldHeight,
      scale: camera.scale.value,
      translateX: camera.translateX.value,
      translateY: camera.translateY.value,
    });
    let seed = (Date.now() >>> 0) || 1;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    setGatherStarts(
      gatherLooseStarts(
        layouts.map((layout) => ({
          id: String(layout.home),
          width: cellMetrics.cellWidth,
          height: cellMetrics.cellHeight,
          homeX: layout.homeX,
          homeY: layout.homeY,
          locked: locked.has(layout.home),
        })),
        view,
        MURAL_SNAP_PT * 1.5,
        random,
      ),
    );
    void playTapFeedback();
  };

  const pickUp = (index: number) => {
    timer.start();
    setZIndices((current) => {
      const count = puzzle ? muralPieceCount({ cols: puzzle.cols, rows: puzzle.rows }) : 0;
      const base = current.length === count ? current : zIndicesSmallOnTop(Array.from({ length: count }, () => 1));
      return bringToFront(base, index);
    });
  };

  const onCancelSheet = () => {
    if (!puzzle) {
      router.back();
      return;
    }
    setSheetOpen(false);
  };

  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.status}>
        {solved
          ? `The mural is back together · ${timer.label}`
          : puzzle
            ? `Drag each piece onto the board · ${timer.label}`
            : 'Pick Easy, Medium, or Hard to scramble a mural.'}
      </OnSkyText>
      {plateImage ? (
        <View style={styles.referenceRow}>
          <Image
            source={plateImage}
            style={styles.reference}
            resizeMode="cover"
            accessibilityLabel="Solved mural"
          />
        </View>
      ) : null}
      <PinchZoomHint visible={Boolean(puzzle) && !solved} />
      {puzzle && !solved ? (
        <View style={styles.zoomRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Move loose pieces into view"
            onPress={gatherPieces}
            style={styles.zoomChip}
          >
            <Text style={styles.zoomLabel}>{GATHER_PIECES_LABEL}</Text>
          </Pressable>
        </View>
      ) : null}
      {puzzle && plateImage ? (
        <View
          style={styles.playground}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            if (width > 0 && Math.abs(width - boardWidth) > 0.5) {
              setBoardWidth(width);
            }
            if (height > 0 && Math.abs(height - playgroundHeight) > 0.5) {
              setPlaygroundHeight(height);
            }
          }}
        >
          {cellMetrics && boardWidth > 0 ? (
            <GestureDetector gesture={camera.cameraGesture}>
              <Animated.View
                style={[
                  {
                    width: boardWidth,
                    height: Math.max(playgroundHeight, cellMetrics.boardHeight),
                  },
                  camera.boardStyle,
                ]}
              >
                <View
                  pointerEvents="none"
                  style={[
                    styles.board,
                    { width: boardWidth, height: cellMetrics.boardHeight },
                  ]}
                />
                {layouts
                  .filter((layout) => locked.has(layout.home))
                  .map((layout) => (
                    <View
                      key={`locked-${layout.home}`}
                      pointerEvents="none"
                      style={{
                        position: 'absolute',
                        left: layout.homeX,
                        top: layout.homeY,
                        width: cellMetrics.cellWidth,
                        height: cellMetrics.cellHeight,
                        overflow: 'hidden',
                        zIndex: 0,
                      }}
                    >
                      <Image
                        source={plateImage}
                        resizeMode="cover"
                        accessibilityIgnoresInvertColors
                        style={{
                          position: 'absolute',
                          width: cellMetrics.cellWidth * puzzle.cols,
                          height: cellMetrics.cellHeight * puzzle.rows,
                          left: -homeCol(layout.home, puzzle.cols) * cellMetrics.cellWidth,
                          top: -homeRow(layout.home, puzzle.cols) * cellMetrics.cellHeight,
                        }}
                      />
                    </View>
                  ))}
                {layouts.map((layout, index) => {
                  if (locked.has(layout.home) || solved) {
                    return null;
                  }
                  return (
                    <DraggablePuzzlePiece
                      key={`${layout.home}-${scatterSeed}`}
                      startX={layout.startX}
                      startY={layout.startY}
                      homeX={layout.homeX}
                      homeY={layout.homeY}
                      snapPt={MURAL_SNAP_PT}
                      scale={camera.scale}
                      zIndex={zIndices[index] ?? index + 1}
                      onPickUp={() => {
                        pickUp(index);
                      }}
                      onLock={() => {
                        lockPiece(layout.home);
                      }}
                    >
                      <View
                        style={{
                          width: cellMetrics.cellWidth,
                          height: cellMetrics.cellHeight,
                          overflow: 'hidden',
                        }}
                      >
                        <Image
                          source={plateImage}
                          resizeMode="cover"
                          accessibilityIgnoresInvertColors
                          accessibilityLabel="Mural piece"
                          style={{
                            position: 'absolute',
                            width: cellMetrics.cellWidth * puzzle.cols,
                            height: cellMetrics.cellHeight * puzzle.rows,
                            left: -homeCol(layout.home, puzzle.cols) * cellMetrics.cellWidth,
                            top: -homeRow(layout.home, puzzle.cols) * cellMetrics.cellHeight,
                          }}
                        />
                      </View>
                    </DraggablePuzzlePiece>
                  );
                })}
              </Animated.View>
            </GestureDetector>
          ) : null}
        </View>
      ) : (
        <ContentCapsule style={styles.waiting}>
          <Text style={styles.waitingText}>Pick Easy, Medium, or Hard to scramble a mural.</Text>
        </ContentCapsule>
      )}
      <PuzzleWinCard
        visible={solved && !sheetOpen}
        headline={muralWinHeadline()}
        placeName={plate?.name}
        timeLine={puzzleWinTimeLine(timer.label)}
        announcement={muralWinAnnouncement(plate?.name ?? 'the mural', timer.label)}
        onPlayAgain={() => {
          setSheetOpen(true);
        }}
        onBack={() => {
          router.back();
        }}
      />
      <FixTheMuralDifficultySheet
        visible={sheetOpen}
        onPick={startPuzzle}
        onCancel={onCancelSheet}
      />
    </SceneryScreenFrame>
  );
}

const styles = StyleSheet.create({
  status: {
    fontFamily: fonts.display,
    fontSize: 16,
    marginBottom: spacing.sm,
  },
  referenceRow: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  reference: {
    width: 120,
    height: 60,
    borderRadius: radii.md,
    borderWidth: borders.thick,
    borderColor: colors.roadGrayLight,
  },
  zoomRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
  playground: {
    width: '100%',
    flexGrow: 1,
    minHeight: 180,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  board: {
    backgroundColor: colors.cream,
    borderRadius: radii.sm,
    borderWidth: borders.thick,
    borderColor: colors.roadGrayLight,
  },
  waiting: {
    marginBottom: spacing.md,
  },
  waitingText: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.roadGray,
    textAlign: 'center',
  },
});
