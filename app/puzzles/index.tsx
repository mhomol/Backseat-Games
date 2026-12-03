import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { SignPostButton } from '@/components/brand/SignPostButton';
import { PUZZLES } from '@/data/puzzles';
import { fonts, spacing } from '@/theme';

export default function PuzzlePickerScreen() {
  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.lead}>Puzzles</OnSkyText>
      <OnSkyText tone="muted" style={styles.hint}>
        Short on-phone rounds for the back seat. Guess the State is first; more puzzles can slot in
        here later.
      </OnSkyText>
      <View style={styles.signs}>
        {PUZZLES.map((puzzle) => (
          <SignPostButton
            key={puzzle.id}
            label={puzzle.label}
            color={puzzle.color}
            onPress={() => {
              router.push(puzzle.route);
            }}
          />
        ))}
      </View>
    </SceneryScreenFrame>
  );
}

const styles = StyleSheet.create({
  lead: {
    fontSize: 22,
    fontFamily: fonts.displayBold,
    marginBottom: spacing.sm,
  },
  hint: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  signs: {
    alignItems: 'flex-start',
  },
});
