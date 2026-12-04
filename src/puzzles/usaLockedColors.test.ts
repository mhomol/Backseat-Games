import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { USA_CONTIGUOUS_SLOTS } from '../data/usaContiguousMap';
import {
  assignLockedColorIndexes,
  contiguousNeighbors,
  USA_LOCKED_PALETTE,
  USA_LOCKED_SWATCH_BY_CODE,
  USA_LOOSE_FILL,
} from './usaLockedColors';

describe('usaLockedColors', () => {
  it('colors every contiguous state without giving neighbors the same fill', () => {
    const indexes = assignLockedColorIndexes();
    assert.equal(Object.keys(indexes).length, 48);
    for (const slot of USA_CONTIGUOUS_SLOTS) {
      const swatch = USA_LOCKED_SWATCH_BY_CODE[slot.code];
      assert.ok(swatch, slot.code);
      assert.notEqual(swatch.fill.toLowerCase(), USA_LOOSE_FILL.toLowerCase());
      assert.notEqual(swatch.border.toLowerCase(), USA_LOOSE_FILL.toLowerCase());
      for (const neighbor of contiguousNeighbors(slot.code)) {
        assert.notEqual(
          USA_LOCKED_SWATCH_BY_CODE[slot.code]?.fill,
          USA_LOCKED_SWATCH_BY_CODE[neighbor]?.fill,
          `${slot.code} vs ${neighbor}`,
        );
      }
    }
  });

  it('stays within the six picture-book swatches', () => {
    const fills = new Set(Object.values(USA_LOCKED_SWATCH_BY_CODE).map((swatch) => swatch.fill));
    for (const fill of fills) {
      assert.equal(USA_LOCKED_PALETTE.some((swatch) => swatch.fill === fill), true);
    }
    assert.ok(fills.size >= 4);
    assert.ok(fills.size <= USA_LOCKED_PALETTE.length);
  });
});
