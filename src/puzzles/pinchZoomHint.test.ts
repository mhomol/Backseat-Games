import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GATHER_PIECES_LABEL, PINCH_ZOOM_HINT } from './pinchZoomHint';

describe('pinchZoomHint', () => {
  it('is a kid-friendly pinch reminder with no price copy', () => {
    assert.equal(PINCH_ZOOM_HINT, 'Pinch to zoom. Use two fingers to move around.');
    assert.equal(/\$|price|cost/i.test(PINCH_ZOOM_HINT), false);
  });

  it('names the gather control', () => {
    assert.equal(GATHER_PIECES_LABEL, 'Gather pieces');
    assert.equal(/\$|price|cost/i.test(GATHER_PIECES_LABEL), false);
  });
});
