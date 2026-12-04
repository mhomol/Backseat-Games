import { useEffect, useState } from 'react';
import { AccessibilityInfo, Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { BigButton } from '@/components/BigButton';
import { PUZZLE_WIN_CARD_DELAY_MS } from '@/puzzles/puzzleWinCopy';
import { playWinFeedback } from '@/services/feedback';
import { borders, colors, fonts, radii, spacing } from '@/theme';

type PuzzleWinCardProps = {
  visible: boolean;
  headline: string;
  announcement: string;
  timeLine: string;
  placeName?: string;
  onPlayAgain: () => void;
  onBack: () => void;
};

export function PuzzleWinCard({
  visible,
  headline,
  announcement,
  timeLine,
  placeName,
  onPlayAgain,
  onBack,
}: PuzzleWinCardProps) {
  const [shown, setShown] = useState(false);
  const scale = useSharedValue(0.86);

  useEffect(() => {
    if (!visible) {
      setShown(false);
      scale.value = 0.86;
      return;
    }
    let cancelled = false;
    const id = setTimeout(() => {
      if (cancelled) {
        return;
      }
      setShown(true);
    }, PUZZLE_WIN_CARD_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [scale, visible]);

  useEffect(() => {
    if (!shown) {
      return;
    }
    scale.value = withSpring(1, { damping: 14, stiffness: 220 });
    void playWinFeedback();
    AccessibilityInfo.announceForAccessibility(announcement);
  }, [announcement, scale, shown]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Modal transparent animationType="none" visible={shown} accessibilityViewIsModal>
      <View
        style={styles.overlay}
        accessibilityRole="alert"
        accessibilityLabel={announcement}
      >
        <Animated.View style={[styles.card, cardStyle]}>
          <Text style={styles.headline}>{headline}</Text>
          {placeName ? <Text style={styles.place}>{placeName}</Text> : null}
          <Text style={styles.time}>{timeLine}</Text>
          <BigButton label="Play again" onPress={onPlayAgain} variant="accent" />
          <BigButton label="Back" onPress={onBack} variant="secondary" />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(45, 52, 54, 0.55)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.cream,
    borderWidth: borders.extraThick,
    borderColor: colors.sunnyYellowDark,
    borderRadius: radii.xl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  headline: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    color: colors.coral,
    textAlign: 'center',
  },
  place: {
    fontFamily: fonts.displayBold,
    fontSize: 26,
    color: colors.roadGray,
    textAlign: 'center',
  },
  time: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.roadGray,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});
