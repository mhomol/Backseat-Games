import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  bringToFront,
  gatherLooseStarts,
  hypotDistance,
  MURAL_SNAP_PT,
  scatterPosition,
  screenPtToBoard,
  shouldLock,
  USA_SNAP_PT,
  visibleWorldRect,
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

  it('maps a zoomed viewport to a smaller world rect', () => {
    const full = visibleWorldRect({
      viewWidth: 343,
      viewHeight: 213,
      worldWidth: 343,
      worldHeight: 213,
      scale: 1,
      translateX: 0,
      translateY: 0,
      inset: 0,
    });
    assert.ok(Math.abs(full.width - 343) < 1, `full width ${full.width}`);
    assert.ok(Math.abs(full.height - 213) < 1, `full height ${full.height}`);

    const zoomed = visibleWorldRect({
      viewWidth: 343,
      viewHeight: 213,
      worldWidth: 343,
      worldHeight: 213,
      scale: 2,
      translateX: 0,
      translateY: 0,
      inset: 0,
    });
    assert.ok(zoomed.width < full.width * 0.6, `zoomed width ${zoomed.width}`);
    assert.ok(zoomed.height < full.height * 0.6, `zoomed height ${zoomed.height}`);
  });

  it('gathers only unlocked pieces into the view rect', () => {
    const view = { x: 80, y: 40, width: 120, height: 90 };
    const pieces = [
      { id: 'locked', width: 30, height: 20, homeX: 10, homeY: 10, locked: true },
      { id: 'a', width: 30, height: 20, homeX: 200, homeY: 180, locked: false },
      { id: 'b', width: 24, height: 18, homeX: 0, homeY: 0, locked: false },
    ];
    const starts = gatherLooseStarts(pieces, view, 20, seededRandom(9));
    assert.equal('locked' in starts, false);
    assert.equal(Object.keys(starts).sort().join(','), 'a,b');
    for (const id of ['a', 'b'] as const) {
      const point = starts[id];
      assert.ok(point);
      assert.ok(point.x < view.x + view.width + 30, `${id} x ${point.x}`);
      assert.ok(point.y < view.y + view.height + 20, `${id} y ${point.y}`);
      assert.ok(point.x > view.x - 30, `${id} x ${point.x}`);
      assert.ok(point.y > view.y - 20, `${id} y ${point.y}`);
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
