import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { plates } from '../data';
import {
  createMuralPuzzle,
  identitySlots,
  isMuralSolved,
  MURAL_GRIDS,
  MURAL_PLATE_CODES,
  muralCellSize,
  muralGapForDifficulty,
  muralPieceCount,
  scrambleSlots,
  swapMuralSlots,
} from './fixTheMural';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');
const platesDir = join(repoRoot, 'assets/plates');

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

describe('fixTheMural', () => {
  it('uses 12 / 24 / 54 pieces on 4×3, 6×4, and 9×6 grids', () => {
    assert.deepEqual(MURAL_GRIDS.easy, { cols: 4, rows: 3 });
    assert.deepEqual(MURAL_GRIDS.medium, { cols: 6, rows: 4 });
    assert.deepEqual(MURAL_GRIDS.hard, { cols: 9, rows: 6 });
    assert.equal(muralPieceCount(MURAL_GRIDS.easy), 12);
    assert.equal(muralPieceCount(MURAL_GRIDS.medium), 24);
    assert.equal(muralPieceCount(MURAL_GRIDS.hard), 54);
  });

  it('bundles landmark art for every plate (US and Canada)', () => {
    assert.equal(plates.length, 63);
    assert.equal(MURAL_PLATE_CODES.length, 63);
    for (const plate of plates) {
      assert.equal(existsSync(join(platesDir, `${plate.code}.png`)), true, plate.code);
    }
  });

  it('scrambles into a non-identity permutation of all pieces', () => {
    const count = muralPieceCount(MURAL_GRIDS.easy);
    for (let seed = 1; seed <= 40; seed += 1) {
      const slots = scrambleSlots(count, seededRandom(seed));
      assert.equal(slots.length, count);
      assert.deepEqual([...slots].sort((a, b) => a - b), identitySlots(count));
      assert.equal(isMuralSolved(slots), false);
    }
  });

  it('swaps two slots and reports solved on the identity', () => {
    const start = [1, 0, 2, 3];
    const swapped = swapMuralSlots(start, 0, 1);
    assert.deepEqual(swapped, [0, 1, 2, 3]);
    assert.equal(isMuralSolved(swapped), true);
    assert.equal(isMuralSolved(start), false);
    assert.equal(swapMuralSlots(start, 2, 2), start);
  });

  it('picks a bundled plate and matching grid for each difficulty', () => {
    const easy = createMuralPuzzle('easy', seededRandom(3));
    assert.equal(easy.cols, 4);
    assert.equal(easy.rows, 3);
    assert.equal(easy.slots.length, 12);
    assert.equal(MURAL_PLATE_CODES.includes(easy.plateCode), true);
    assert.equal(isMuralSolved(easy.slots), false);

    const hard = createMuralPuzzle('hard', seededRandom(11), ['GA', 'ON']);
    assert.equal(hard.cols, 9);
    assert.equal(hard.rows, 6);
    assert.equal(hard.slots.length, 54);
    assert.equal(['GA', 'ON'].includes(hard.plateCode), true);
  });

  it('sizes Hard cells on a 375pt phone with 16pt screen padding', () => {
    const screenWidth = 375;
    const framePadding = 16 * 2;
    const boardWidth = screenWidth - framePadding;
    const gap = muralGapForDifficulty('hard');
    assert.equal(gap, 0);
    const { cellWidth, cellHeight } = muralCellSize(boardWidth, 9, 6, gap);
    // ~38×29: no gutters; height is under the 36pt floor because the mural is 2:1.
    assert.ok(cellWidth > 37 && cellWidth < 39, `hard cell width ${cellWidth}`);
    assert.ok(cellHeight > 28 && cellHeight < 30, `hard cell height ${cellHeight}`);
  });
});
