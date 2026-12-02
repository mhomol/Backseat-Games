import type { SceneryVariant } from './brandAssets';
import type { HangmanCharacter, ThemeSeason } from '../types/theme';

export const BARRY_SEASON_SKIES: Record<ThemeSeason, Record<SceneryVariant, string>> = {
  spring: { home: '#FEEEBF', host: '#FEEEBF', join: '#FEEEBF', lobby: '#FEEEBF' },
  summer: { home: '#FEECBB', host: '#FEECBB', join: '#FEECBB', lobby: '#FEECBB' },
  fall: { home: '#FEEAB8', host: '#FEEAB8', join: '#FEEAB8', lobby: '#FEEAB8' },
  winter: { home: '#FDECCA', host: '#FDECCA', join: '#FDECCA', lobby: '#FDECCA' },
};

export const BARRY_SEASON_HANGMAN: Record<ThemeSeason, HangmanCharacter> = {
  spring: 'barry-spring',
  summer: 'barry-summer',
  fall: 'barry-fall',
  winter: 'barry-winter',
};
