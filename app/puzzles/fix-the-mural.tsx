import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { ContentCapsule } from '@/components/brand/ContentCapsule';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { FixTheMuralDifficultySheet } from '@/components/FixTheMuralDifficultySheet';
import { plateByCode } from '@/data';
import { plateImageByCode } from '@/data/plateImages';
import {
  createMuralPuzzle,
  homeCol,
  homeRow,
  isMuralSolved,
  muralCellSize,
  muralGapForDifficulty,
  swapMuralSlots,
  type MuralDifficulty,
  type MuralPuzzle,
} from '@/puzzles/fixTheMural';
import { playClaimFeedback, playTapFeedback, playWinFeedback } from '@/services/feedback';
import { useElapsedTimer } from '@/hooks/useElapsedTimer';
import { borders, colors, fonts, radii, spacing } from '@/theme';

export default function FixTheMuralScreen() {
  const [difficulty, setDifficulty] = useState<MuralDifficulty | null>(null);
  const [puzzle, setPuzzle] = useState<MuralPuzzle | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(true);
  const [boardWidth, setBoardWidth] = useState(0);
  const timer = useElapsedTimer();

  const solved = puzzle ? isMuralSolved(puzzle.slots) : false;
  const plate = puzzle ? plateByCode[puzzle.plateCode] : undefined;
  const plateImage = puzzle ? plateImageByCode[puzzle.plateCode] : undefined;
  const gap = muralGapForDifficulty(difficulty ?? 'easy');

  const cellMetrics = useMemo(() => {
    if (!puzzle || boardWidth <= 0) {
      return null;
    }
    return muralCellSize(boardWidth, puzzle.cols, puzzle.rows, gap);
  }, [boardWidth, gap, puzzle]);

  const startPuzzle = (nextDifficulty: MuralDifficulty) => {
    timer.reset();
    setDifficulty(nextDifficulty);
    setPuzzle(createMuralPuzzle(nextDifficulty));
    setSelected(null);
    setSheetOpen(false);
  };

  const onSlotPress = (index: number) => {
    if (!puzzle || solved) {
      return;
    }
    timer.start();
    if (selected === null) {
      setSelected(index);
      void playTapFeedback();
      return;
    }
    if (selected === index) {
      setSelected(null);
      void playTapFeedback();
      return;
    }
    const nextSlots = swapMuralSlots(puzzle.slots, selected, index);
    const nextPuzzle = { ...puzzle, slots: nextSlots };
    setPuzzle(nextPuzzle);
    setSelected(null);
    if (isMuralSolved(nextSlots)) {
      timer.stop();
      void playWinFeedback();
    } else {
      void playClaimFeedback();
    }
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
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <OnSkyText style={styles.status}>
        {solved
          ? `The mural is back together · ${timer.label}`
          : puzzle
            ? `Tap two pieces to swap · ${timer.label}`
            : 'Tap one piece, then tap another to swap.'}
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
      {puzzle && plateImage ? (
        <View
          style={styles.board}
          onLayout={(event) => {
            const width = event.nativeEvent.layout.width;
            if (width > 0 && Math.abs(width - boardWidth) > 0.5) {
              setBoardWidth(width);
            }
          }}
        >
          {cellMetrics
            ? puzzle.slots.map((home, index) => {
                const col = homeCol(home, puzzle.cols);
                const row = homeRow(home, puzzle.cols);
                const imageWidth = cellMetrics.cellWidth * puzzle.cols;
                const imageHeight = cellMetrics.cellHeight * puzzle.rows;
                return (
                  <Pressable
                    key={index}
                    accessibilityRole="button"
                    accessibilityLabel={`Mural piece row ${Math.floor(index / puzzle.cols) + 1}, column ${(index % puzzle.cols) + 1}`}
                    disabled={solved}
                    onPress={() => {
                      onSlotPress(index);
                    }}
                    style={[
                      styles.cell,
                      {
                        width: cellMetrics.cellWidth,
                        height: cellMetrics.cellHeight,
                        marginRight: index % puzzle.cols === puzzle.cols - 1 ? 0 : gap,
                        marginBottom: Math.floor(index / puzzle.cols) === puzzle.rows - 1 ? 0 : gap,
                      },
                    ]}
                  >
                    <Image
                      source={plateImage}
                      resizeMode="cover"
                      accessibilityIgnoresInvertColors
                      style={{
                        position: 'absolute',
                        width: imageWidth,
                        height: imageHeight,
                        left: -col * cellMetrics.cellWidth,
                        top: -row * cellMetrics.cellHeight,
                      }}
                    />
                    {selected === index ? <View pointerEvents="none" style={styles.cellSelected} /> : null}
                  </Pressable>
                );
              })
            : null}
        </View>
      ) : (
        <ContentCapsule style={styles.waiting}>
          <Text style={styles.waitingText}>Pick Easy, Medium, or Hard to scramble a mural.</Text>
        </ContentCapsule>
      )}
      {solved && plate ? (
        <ContentCapsule style={styles.doneCard}>
          <Text style={styles.doneTitle}>{plate.name}</Text>
          <Text style={styles.doneBody}>
            You finished in {timer.label}. Pass the phone and fix another mural.
          </Text>
          <BigButton
            label="Play again"
            onPress={() => {
              setSheetOpen(true);
            }}
            variant="accent"
          />
          <BigButton
            label="Back to puzzles"
            onPress={() => {
              router.back();
            }}
            variant="secondary"
          />
        </ContentCapsule>
      ) : null}
      <FixTheMuralDifficultySheet
        visible={sheetOpen}
        onPick={startPuzzle}
        onCancel={onCancelSheet}
      />
      </ScrollView>
    </SceneryScreenFrame>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: spacing.md,
  },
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
  board: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
  },
  cell: {
    overflow: 'hidden',
    backgroundColor: colors.cream,
  },
  cellSelected: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: borders.thick,
    borderColor: colors.sunnyYellow,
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
