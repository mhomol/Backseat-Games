import type { ThemeSeason } from '../types/theme';

export { isThemeSeason, type ThemeSeason } from '../types/theme';

/** Northern-hemisphere meteorological seasons from a local date. */
export function seasonFromDate(date: Date): ThemeSeason {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) {
    return 'spring';
  }
  if (month >= 6 && month <= 8) {
    return 'summer';
  }
  if (month >= 9 && month <= 11) {
    return 'fall';
  }
  return 'winter';
}
