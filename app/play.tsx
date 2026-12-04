import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { PlayChoiceTile } from '@/components/brand/PlayChoiceTile';
import { SceneryScreenFrame } from '@/components/brand/SceneryScreenFrame';
import { PLAY_CATEGORIES, type PlayCategory } from '@/data/playCategories';
import { fonts, spacing } from '@/theme';

function CategoryTile({ category }: { category: PlayCategory }) {
  return (
    <PlayChoiceTile
      label={category.label}
      color={category.color}
      icon={category.icon}
      onPress={() => {
        router.push(category.route);
      }}
    />
  );
}

export default function PlayCategoryScreen() {
  const [first, second, ...rest] = PLAY_CATEGORIES;

  return (
    <SceneryScreenFrame variant="join">
      <OnSkyText style={styles.lead}>What do you want to play?</OnSkyText>
      <OnSkyText tone="muted" style={styles.hint}>
        Road Trip games use the looking-out-the-window signs. Puzzles and Trivia stay on this phone
        — pass it around if you want to take turns.
      </OnSkyText>
      <View style={styles.tiles}>
        <View style={styles.pairRow}>
          {first ? <CategoryTile category={first} /> : null}
          {second ? <CategoryTile category={second} /> : null}
        </View>
        {rest.map((category) => (
          <View key={category.id} style={styles.centerRow}>
            <View style={styles.centerSlot}>
              <PlayChoiceTile
                label={category.label}
                color={category.color}
                icon={category.icon}
                style={styles.centerTile}
                onPress={() => {
                  router.push(category.route);
                }}
              />
            </View>
          </View>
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
    gap: spacing.md,
  },
  pairRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  centerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  centerSlot: {
    width: '48%',
    minWidth: 140,
  },
  centerTile: {
    width: '100%',
    maxWidth: '100%',
    flexGrow: 0,
    flexBasis: 'auto',
    minWidth: 0,
  },
});
