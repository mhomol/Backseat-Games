export const THEME_IDS = ['classic', 'halloween', 'thanksgiving', 'christmas', 'barry'] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export type PaidThemeId = Exclude<ThemeId, 'classic'>;

export const PAID_THEME_IDS = THEME_IDS.filter((id): id is PaidThemeId => id !== 'classic');

export type ThemeAmbient = 'classic' | 'leaves' | 'snow' | 'halloween';

export type HangmanCharacter = 'hitchhiker' | 'pilgrim' | 'santa' | 'ghost' | 'skeleton' | 'snowman';

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return typeof value === 'string' && (THEME_IDS as readonly string[]).includes(value);
}

export function isPaidThemeId(value: string | null | undefined): value is PaidThemeId {
  return typeof value === 'string' && (PAID_THEME_IDS as readonly string[]).includes(value);
}
