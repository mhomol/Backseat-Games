import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  bringToFront,
  hypotDistance,
  MURAL_SNAP_PT,
  scatterPosition,
  screenPtToBoard,
  shouldLock,
  USA_SNAP_PT,
  zIndicesSmallOnTop,
} from './dragLock';

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

describe('dragLock', () => {
  it('locks at the USA 28pt radius and not beyond it', () => {
    assert.equal(shouldLock(0, 0, 0, 0, USA_SNAP_PT), true);
    assert.equal(shouldLock(20, 0, 0, 0, USA_SNAP_PT), true);
    assert.equal(shouldLock(28, 0, 0, 0, USA_SNAP_PT), true);
    assert.equal(shouldLock(29, 0, 0, 0, USA_SNAP_PT), false);
  });

  it('locks at the mural 22pt radius and not beyond it', () => {
    assert.equal(shouldLock(10, 0, 10, 0, MURAL_SNAP_PT), true);
    assert.equal(shouldLock(10 + 22, 0, 10, 0, MURAL_SNAP_PT), true);
    assert.equal(shouldLock(10 + 23, 0, 10, 0, MURAL_SNAP_PT), false);
  });

  it('converts screen-point snap into tighter board units when zoomed', () => {
    assert.equal(screenPtToBoard(28, 1), 28);
    assert.equal(screenPtToBoard(28, 4), 7);
    assert.equal(shouldLock(0, 0, 8, 0, screenPtToBoard(28, 4)), false);
    assert.equal(shouldLock(0, 0, 7, 0, screenPtToBoard(28, 4)), true);
  });

  it('scatters away from home and keeps 54 pieces finite', () => {
    const playground = { width: 343, height: 300 };
    const box = { width: 37, height: 28 };
    const home = { x: 40, y: 40 };
    for (let seed = 1; seed <= 54; seed += 1) {
      const point = scatterPosition(box, playground, home, 40, seededRandom(seed));
      assert.equal(Number.isFinite(point.x), true);
      assert.equal(Number.isFinite(point.y), true);
      assert.ok(hypotDistance(point.x, point.y, home.x, home.y) >= 40, `seed ${seed}`);
    }
  });

  it('stacks small pieces above large ones, then brings a pickup to the front', () => {
    const z = zIndicesSmallOnTop([100, 10, 50]);
    assert.ok(z[1] > z[2] && z[2] > z[0]);
    const front = bringToFront(z, 0);
    assert.ok(front[0] > front[1] && front[0] > front[2]);
    assert.deepEqual(bringToFront(z, -1), z);
  });
});
