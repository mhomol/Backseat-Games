import { StyleSheet } from 'react-native';
import { OnSkyText } from '@/components/brand/OnSkyText';
import { PINCH_ZOOM_HINT } from '@/puzzles/pinchZoomHint';
import { fonts, spacing } from '@/theme';

type PinchZoomHintProps = {
  visible: boolean;
};

export function PinchZoomHint({ visible }: PinchZoomHintProps) {
  if (!visible) {
    return null;
  }
  return (
    <OnSkyText tone="muted" style={styles.hint}>
      {PINCH_ZOOM_HINT}
    </OnSkyText>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginBottom: spacing.sm,
  },
});
