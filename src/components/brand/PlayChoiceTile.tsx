import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { playTapFeedback } from '@/services/feedback';
import { borders, fonts, radii, shadows, spacing, signPostColors, type SignPostColor } from '@/theme';

type PlayChoiceTileProps = {
  label: string;
  color: SignPostColor;
  icon: ImageSourcePropType;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/** Large sky-area tile. Two fit a phone row; a third wraps at the same size. */
export function PlayChoiceTile({
  label,
  color,
  icon,
  onPress,
  accessibilityLabel,
  style,
}: PlayChoiceTileProps) {
  const palette = signPostColors[color];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={() => {
        void playTapFeedback();
        onPress();
      }}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: palette.fill, borderColor: palette.border },
        style,
        pressed && styles.pressed,
      ]}
    >
      <Image source={icon} style={styles.icon} resizeMode="contain" accessibilityIgnoresInvertColors />
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexBasis: '44%',
    maxWidth: '48%',
    minWidth: 140,
    minHeight: 152,
    aspectRatio: 1,
    borderWidth: borders.extraThick,
    borderRadius: radii.xl,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.button,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  icon: {
    width: '72%',
    flexGrow: 1,
    maxHeight: 96,
  },
  label: {
    fontFamily: fonts.displayBold,
    fontSize: 15,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
