import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { SignPostButton } from '@/components/brand/SignPostButton';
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
      <View style={styles.signs}>
        {PLAY_CATEGORIES.map((category) => (
          <SignPostButton
            key={category.id}
            label={category.label}
            color={category.color}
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
  signs: {
    alignItems: 'flex-start',
  },
});
