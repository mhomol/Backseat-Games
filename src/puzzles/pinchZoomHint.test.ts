import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PINCH_ZOOM_HINT } from './pinchZoomHint';

describe('pinchZoomHint', () => {
  it('is a kid-friendly pinch reminder with no price copy', () => {
    assert.equal(PINCH_ZOOM_HINT, 'Pinch to zoom in or out');
    assert.equal(/\$|price|cost/i.test(PINCH_ZOOM_HINT), false);
  });
});
