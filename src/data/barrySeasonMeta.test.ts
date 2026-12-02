import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { THEME_SEASONS } from '../types/theme';
import { BARRY_SEASON_HANGMAN, BARRY_SEASON_SKIES } from './barrySeasonMeta';

const HERO_SLOTS = ['home', 'host', 'join', 'lobby'] as const;

describe('Barry season meta', () => {
  it('has a sky for every season and hero slot', () => {
    for (const season of THEME_SEASONS) {
      for (const slot of HERO_SLOTS) {
        assert.match(BARRY_SEASON_SKIES[season][slot], /^#[0-9A-F]{6}$/);
      }
    }
  });

  it('maps each season to its Hangman character id', () => {
    assert.equal(BARRY_SEASON_HANGMAN.spring, 'barry-spring');
    assert.equal(BARRY_SEASON_HANGMAN.summer, 'barry-summer');
    assert.equal(BARRY_SEASON_HANGMAN.fall, 'barry-fall');
    assert.equal(BARRY_SEASON_HANGMAN.winter, 'barry-winter');
  });
});
