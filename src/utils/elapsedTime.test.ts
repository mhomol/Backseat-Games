import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatElapsed } from './elapsedTime';

describe('formatElapsed', () => {
  it('formats minutes and zero-padded seconds', () => {
    assert.equal(formatElapsed(0), '0:00');
    assert.equal(formatElapsed(999), '0:00');
    assert.equal(formatElapsed(1000), '0:01');
    assert.equal(formatElapsed(61_000), '1:01');
    assert.equal(formatElapsed(125_000), '2:05');
  });
});
