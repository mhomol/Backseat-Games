import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { APP_URLS, MEET_BARRY_BOOKS_LABEL } from './urls';

const FORBIDDEN = /\$|price|cost|buy|amazon|kindle/i;

describe('APP_URLS', () => {
  it('points Barry books at the first-party Homol Works page', () => {
    assert.equal(APP_URLS.barryBooks, 'https://homol.work/barry');
    assert.equal(APP_URLS.barryBooks.startsWith('https://homol.work/'), true);
  });
});

describe('Meet Barry books copy', () => {
  it('is learn-more wording with no storefront language', () => {
    assert.equal(MEET_BARRY_BOOKS_LABEL, 'Meet Barry in his books');
    assert.equal(FORBIDDEN.test(MEET_BARRY_BOOKS_LABEL), false);
    assert.equal(FORBIDDEN.test(APP_URLS.barryBooks), false);
  });
});
