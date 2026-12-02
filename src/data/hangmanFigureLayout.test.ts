import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hangmanFigureLayout } from './hangmanFigureLayout';

const BARRY_IDS = ['barry-spring', 'barry-summer', 'barry-fall', 'barry-winter'] as const;

describe('hangmanFigureLayout', () => {
  it('has a layout for every Barry season character', () => {
    for (const id of BARRY_IDS) {
      const layout = hangmanFigureLayout(id);
      assert.ok(layout, id);
      assert.ok(layout.head);
    }
  });

  it('uses the locked head boxes', () => {
    assert.deepEqual(hangmanFigureLayout('barry-spring')?.head, {
      dx: 0.1,
      dy: -7.7,
      width: 43.7,
      height: 48.9,
      zIndex: 5,
    });
    assert.deepEqual(hangmanFigureLayout('barry-summer')?.head, {
      dx: 0.1,
      dy: -7.7,
      width: 43.7,
      height: 48.9,
      zIndex: 5,
    });
    assert.deepEqual(hangmanFigureLayout('barry-fall')?.head, {
      dx: -5.2,
      dy: -16,
      width: 52.4,
      height: 61.6,
      zIndex: 5,
    });
    assert.deepEqual(hangmanFigureLayout('barry-winter')?.head, {
      dx: 1.2,
      dy: -12.1,
      width: 48,
      height: 62.3,
      zIndex: 5,
    });
  });
});
