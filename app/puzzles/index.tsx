import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { PlayChoiceTile } from '@/components/brand/PlayChoiceTile';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { PUZZLES } from '@/data/puzzles';
import { fonts, spacing } from '@/theme';

export default function PuzzlePickerScreen() {
  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.lead}>Puzzles</OnSkyText>
      <OnSkyText tone="muted" style={styles.hint}>
        Short on-phone rounds for the back seat. Drag mural pieces onto the board, or drag the lower
        48 onto the map.
      </OnSkyText>
      <View style={styles.tiles}>
        {PUZZLES.map((puzzle) => (
          <PlayChoiceTile
            key={puzzle.id}
            label={puzzle.label}
            color={puzzle.color}
            icon={puzzle.icon}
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
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
});
