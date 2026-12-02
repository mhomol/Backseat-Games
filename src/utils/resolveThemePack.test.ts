import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { ThemePack } from '../data/themes';
import { resolveThemePack } from './resolveThemePack';

const classic = {
  id: 'classic',
  name: 'Classic',
  productId: null,
  sky: '#59B9E1',
  ambient: 'classic',
  hangmanCharacter: 'hitchhiker',
  freeCenterLabel: 'Road Trip!',
  extraBingoItems: [],
  scenery: [],
  heroes: {
    home: { source: 1, sky: '#59B9E1' },
    host: { source: 2, sky: '#5ABAE2' },
    join: { source: 3, sky: '#5BB9E2' },
    lobby: { source: 3, sky: '#5BB9E2' },
  },
} as unknown as ThemePack;

const barry = {
  id: 'barry',
  name: 'Barry',
  productId: 'sku',
  sky: '#FEEEBF',
  ambient: 'classic',
  hangmanCharacter: 'barry-spring',
  freeCenterLabel: 'Road Trip!',
  extraBingoItems: [],
  scenery: [],
  heroes: {
    home: { source: 10, sky: '#FEEEBF' },
    host: { source: 11, sky: '#FEEEBF' },
    join: { source: 12, sky: '#FEEEBF' },
    lobby: { source: 12, sky: '#FEEEBF' },
  },
  seasonal: {
    spring: {
      sky: '#FEEEBF',
      hangmanCharacter: 'barry-spring',
      heroes: {
        home: { source: 10, sky: '#FEEEBF' },
        host: { source: 11, sky: '#FEEEBF' },
        join: { source: 12, sky: '#FEEEBF' },
        lobby: { source: 12, sky: '#FEEEBF' },
      },
    },
    summer: {
      sky: '#FEECBB',
      hangmanCharacter: 'barry-summer',
      heroes: {
        home: { source: 20, sky: '#FEECBB' },
        host: { source: 21, sky: '#FEECBB' },
        join: { source: 22, sky: '#FEECBB' },
        lobby: { source: 22, sky: '#FEECBB' },
      },
    },
    fall: {
      sky: '#FEEAB8',
      hangmanCharacter: 'barry-fall',
      heroes: {
        home: { source: 30, sky: '#FEEAB8' },
        host: { source: 31, sky: '#FEEAB8' },
        join: { source: 32, sky: '#FEEAB8' },
        lobby: { source: 32, sky: '#FEEAB8' },
      },
    },
    winter: {
      sky: '#FDECCA',
      hangmanCharacter: 'barry-winter',
      heroes: {
        home: { source: 40, sky: '#FDECCA' },
        host: { source: 41, sky: '#FDECCA' },
        join: { source: 42, sky: '#FDECCA' },
        lobby: { source: 42, sky: '#FDECCA' },
      },
    },
  },
} as unknown as ThemePack;

describe('resolveThemePack', () => {
  it('leaves non-seasonal packs unchanged', () => {
    assert.equal(resolveThemePack(classic, 'winter', classic), classic);
  });

  it('overlays each Barry season onto heroes, sky, and Hangman', () => {
    const winter = resolveThemePack(barry, 'winter', classic);
    assert.equal(winter.id, 'barry');
    assert.equal(winter.sky, '#FDECCA');
    assert.equal(winter.hangmanCharacter, 'barry-winter');
    assert.equal(winter.heroes.home.sky, '#FDECCA');
    assert.equal(winter.heroes.host.sky, '#FDECCA');
    assert.equal(winter.heroes.join.sky, '#FDECCA');
    assert.equal(winter.heroes.lobby.sky, '#FDECCA');
    const summer = resolveThemePack(barry, 'summer', classic);
    assert.equal(summer.hangmanCharacter, 'barry-summer');
    assert.equal(summer.heroes.home.source, 20);
  });

  it('falls back to Classic heroes when the season is unknown', () => {
    const resolved = resolveThemePack(barry, undefined, classic);
    assert.equal(resolved.id, 'barry');
    assert.equal(resolved.hangmanCharacter, 'hitchhiker');
    assert.equal(resolved.heroes.home.source, 1);
    assert.equal(resolved.sky, '#59B9E1');
  });
});
