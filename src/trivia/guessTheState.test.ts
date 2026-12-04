import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { US_STATE_CODES, US_STATES } from '../data/usStates';
import {
  CHOICES_PER_ROUND,
  createGuessMatch,
  pickChoices,
  preferredDistractors,
  ROUNDS_PER_MATCH,
  scoreGuesses,
} from './guessTheState';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');
const outlinesDir = join(repoRoot, 'assets/state-outlines');
const playIconsDir = join(repoRoot, 'assets/branding/play');
const gameIconsDir = join(repoRoot, 'assets/branding/games');

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

describe('usStates', () => {
  it('lists the 50 US states and no Canadian codes', () => {
    assert.equal(US_STATES.length, 50);
    assert.equal(new Set(US_STATE_CODES).size, 50);
    assert.equal(US_STATE_CODES.includes('DC'), false);
    assert.equal(US_STATE_CODES.includes('PR'), false);
    assert.equal(US_STATE_CODES.includes('ON'), false);
    assert.equal(US_STATES.some((state) => state.code === 'CA' && state.name === 'California'), true);
  });

  it('bundles an outline PNG for every US state', () => {
    for (const code of US_STATE_CODES) {
      assert.equal(existsSync(join(outlinesDir, `${code}.png`)), true, code);
    }
  });
});

describe('play icons', () => {
  it('bundles the Road Trip, Puzzles, and Trivia tile artwork', () => {
    assert.equal(existsSync(join(playIconsDir, 'road-trip.png')), true);
    assert.equal(existsSync(join(playIconsDir, 'puzzles.png')), true);
    assert.equal(existsSync(join(playIconsDir, 'trivia.png')), true);
  });

  it('bundles a 512×512 RGBA icon for each puzzle and trivia game', async () => {
    const { default: sharp } = await import('sharp');
    const ids = ['fix-the-mural', 'piece-the-usa', 'guess-the-state', 'state-capitals'];
    for (const id of ids) {
      const file = join(gameIconsDir, `${id}.png`);
      assert.equal(existsSync(file), true, id);
      const meta = await sharp(file).metadata();
      assert.equal(meta.width, 512, id);
      assert.equal(meta.height, 512, id);
      assert.equal(meta.channels, 4, id);
    }
  });
});

describe('guessTheState', () => {
  it('builds ten unique rounds with four distinct choices including the answer', () => {
    const match = createGuessMatch(seededRandom(7));
    assert.equal(match.rounds.length, ROUNDS_PER_MATCH);
    const answers = match.rounds.map((round) => round.answer.code);
    assert.equal(new Set(answers).size, ROUNDS_PER_MATCH);
    for (const round of match.rounds) {
      assert.equal(round.choices.length, CHOICES_PER_ROUND);
      const codes = round.choices.map((choice) => choice.code);
      assert.equal(new Set(codes).size, CHOICES_PER_ROUND);
      assert.equal(codes.includes(round.answer.code), true);
    }
  });

  it('prefers lookalike and neighbor distractors', () => {
    const preferred = preferredDistractors('CO');
    assert.equal(preferred.includes('WY'), true);
    let hits = 0;
    for (let seed = 1; seed <= 20; seed += 1) {
      const codes = pickChoices('CO', seededRandom(seed)).map((choice) => choice.code);
      assert.equal(codes.includes('CO'), true);
      if (codes.some((code) => preferred.includes(code))) {
        hits += 1;
      }
    }
    assert.equal(hits, 20);
  });

  it('scores a finished match', () => {
    assert.deepEqual(scoreGuesses([true, false, true, true, false]), { correct: 3, total: 5 });
  });
});
