import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isThemeSeason } from '../types/theme';
import { seasonFromDate } from './themeSeason';

function localDate(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, day);
}

describe('seasonFromDate', () => {
  it('maps meteorological northern-hemisphere month ranges', () => {
    assert.equal(seasonFromDate(localDate(2026, 2, 28)), 'winter');
    assert.equal(seasonFromDate(localDate(2024, 2, 29)), 'winter');
    assert.equal(seasonFromDate(localDate(2026, 3, 1)), 'spring');
    assert.equal(seasonFromDate(localDate(2026, 5, 31)), 'spring');
    assert.equal(seasonFromDate(localDate(2026, 6, 1)), 'summer');
    assert.equal(seasonFromDate(localDate(2026, 8, 31)), 'summer');
    assert.equal(seasonFromDate(localDate(2026, 9, 1)), 'fall');
    assert.equal(seasonFromDate(localDate(2026, 11, 30)), 'fall');
    assert.equal(seasonFromDate(localDate(2026, 12, 1)), 'winter');
    assert.equal(seasonFromDate(localDate(2027, 1, 1)), 'winter');
  });

  it('rejects unknown season ids', () => {
    assert.equal(isThemeSeason('spring'), true);
    assert.equal(isThemeSeason('autumn'), false);
    assert.equal(isThemeSeason(undefined), false);
    assert.equal(isThemeSeason(null), false);
  });
});
