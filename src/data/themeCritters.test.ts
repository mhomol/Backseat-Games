import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { crittersForThemeId } from './themeCritters';

describe('theme critters', () => {
  it('maps Barry to pack-level corgi, robin, and paper plane', () => {
    assert.deepEqual(crittersForThemeId('barry'), {
      skyFlyer: 'paperplane',
      skyBird: 'robin',
      groundCritter: 'corgi',
    });
  });

  it('falls back to Classic for unknown themes', () => {
    assert.deepEqual(crittersForThemeId('unknown'), crittersForThemeId('classic'));
  });
});
