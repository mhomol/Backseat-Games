import { Linking, StyleSheet, Text } from 'react-native';
import { APP_URLS, MEET_BARRY_BOOKS_LABEL } from '@/constants/urls';
import { colors, fonts } from '@/theme';

export function MeetBarryBooksLink() {
  return (
    <Text
      accessibilityRole="link"
      accessibilityHint="Opens the Barry books page in the browser"
      style={styles.link}
      onPress={() => void Linking.openURL(APP_URLS.barryBooks)}
    >
      {MEET_BARRY_BOOKS_LABEL}
    </Text>
  );
}

const styles = StyleSheet.create({
  link: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.skyBlueDark,
    textDecorationLine: 'underline',
  },
});
