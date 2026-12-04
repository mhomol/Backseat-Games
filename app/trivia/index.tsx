import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { PlayChoiceTile } from '@/components/brand/PlayChoiceTile';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { TRIVIA } from '@/data/trivia';
import { fonts, spacing } from '@/theme';

export default function TriviaPickerScreen() {
  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.lead}>Trivia</OnSkyText>
      <OnSkyText tone="muted" style={styles.hint}>
        Short on-phone quizzes for the back seat. Guess the State is first; more trivia can slot in
        here later.
      </OnSkyText>
      <View style={styles.tiles}>
        {TRIVIA.map((entry) => (
          <PlayChoiceTile
            key={entry.id}
            label={entry.label}
            color={entry.color}
            icon={entry.icon}
            onPress={() => {
              router.push(entry.route);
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
