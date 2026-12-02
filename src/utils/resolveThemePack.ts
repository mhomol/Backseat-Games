import type { ThemePack } from '../data/themes';
import { isThemeSeason, type ThemeSeason } from '../types/theme';

/**
 * Overlay a seasonal look onto a pack. Non-seasonal packs are unchanged.
 * Unknown / missing season (or a missing season row) falls back to `fallback`
 * heroes, sky, and Hangman character while keeping the pack identity.
 */
export function resolveThemePack(
  pack: ThemePack,
  season: ThemeSeason | null | undefined,
  fallback: ThemePack,
): ThemePack {
  if (!pack.seasonal) {
    return pack;
  }
  const look = isThemeSeason(season) ? pack.seasonal[season] : undefined;
  if (!look) {
    return {
      ...pack,
      sky: fallback.sky,
      hangmanCharacter: fallback.hangmanCharacter,
      heroes: fallback.heroes,
    };
  }
  return {
    ...pack,
    sky: look.sky,
    hangmanCharacter: look.hangmanCharacter,
    heroes: look.heroes,
  };
}
