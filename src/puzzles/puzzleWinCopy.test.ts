import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  muralWinAnnouncement,
  muralWinHeadline,
  puzzleWinTimeLine,
  usaWinAnnouncement,
  usaWinHeadline,
} from './puzzleWinCopy';

describe('puzzleWinCopy', () => {
  it('builds a mural celebration with the place name and time', () => {
    assert.equal(muralWinHeadline(), 'You fixed the mural!');
    assert.equal(puzzleWinTimeLine('0:52'), 'Finished in 0:52');
    assert.equal(
      muralWinAnnouncement('Nebraska', '0:52'),
      'You fixed the mural! Nebraska. Finished in 0:52.',
    );
  });

  it('builds a USA celebration with the time and no price copy', () => {
    assert.equal(usaWinHeadline(), 'You pieced together the USA!');
    const line = usaWinAnnouncement('1:08');
    assert.equal(line, 'You pieced together the USA! Finished in 1:08.');
    assert.equal(/\$|price|cost/i.test(line), false);
  });
});
