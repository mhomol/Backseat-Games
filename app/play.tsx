import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { PlayChoiceTile } from '@/components/brand/PlayChoiceTile';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { PLAY_CATEGORIES } from '@/data/playCategories';
import { fonts, spacing } from '@/theme';

export default function PlayCategoryScreen() {
  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.lead}>What do you want to play?</OnSkyText>
      <OnSkyText tone="muted" style={styles.hint}>
        Road Trip games use the looking-out-the-window signs. Puzzles stay on this phone — pass it
        around if you want to take turns.
      </OnSkyText>
      <View style={styles.tiles}>
        {PLAY_CATEGORIES.map((category) => (
          <PlayChoiceTile
            key={category.id}
            label={category.label}
            color={category.color}
            icon={category.icon}
            onPress={() => {
              router.push(category.route);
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
