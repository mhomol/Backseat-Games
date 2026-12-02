import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_IAP_SKUS,
  BARRY_THEME_PRODUCT_ID,
  CHRISTMAS_THEME_PRODUCT_ID,
  HALLOWEEN_THEME_PRODUCT_ID,
  PAID_THEME_PRODUCT_IDS,
  THANKSGIVING_THEME_PRODUCT_ID,
} from '../types/purchases';
import { PAID_THEME_IDS, isPaidThemeId, isThemeId } from '../types/theme';
import {
  allPaidThemeIds,
  mergeOwnedThemes,
  ownedThemesFromPurchases,
  ownsTheme,
  paidThemeIdForProduct,
  resolveSelectableTheme,
} from './themeEntitlement';

describe('themeEntitlement', () => {
  it('maps product IDs to paid themes', () => {
    assert.equal(paidThemeIdForProduct(THANKSGIVING_THEME_PRODUCT_ID), 'thanksgiving');
    assert.equal(paidThemeIdForProduct(CHRISTMAS_THEME_PRODUCT_ID), 'christmas');
    assert.equal(paidThemeIdForProduct(HALLOWEEN_THEME_PRODUCT_ID), 'halloween');
    assert.equal(paidThemeIdForProduct(BARRY_THEME_PRODUCT_ID), 'barry');
    assert.equal(paidThemeIdForProduct('other'), null);
  });

  it('registers Barry as a paid theme SKU', () => {
    assert.equal(isThemeId('barry'), true);
    assert.equal(isPaidThemeId('barry'), true);
    assert.ok(PAID_THEME_IDS.includes('barry'));
    assert.equal(PAID_THEME_PRODUCT_IDS.barry, 'com.homolworks.backseatgames.theme_barry');
    assert.ok(ALL_IAP_SKUS.includes(BARRY_THEME_PRODUCT_ID));
    assert.deepEqual(allPaidThemeIds(), ['halloween', 'thanksgiving', 'christmas', 'barry']);
  });

  it('Classic is always owned; paid themes need cache', () => {
    assert.equal(ownsTheme('classic', []), true);
    assert.equal(ownsTheme('thanksgiving', []), false);
    assert.equal(ownsTheme('thanksgiving', ['thanksgiving']), true);
    assert.equal(ownsTheme('barry', []), false);
    assert.equal(ownsTheme('barry', ['barry']), true);
  });

  it('resolveSelectableTheme falls back when unowned or invalid', () => {
    assert.equal(resolveSelectableTheme('thanksgiving', []), 'classic');
    assert.equal(resolveSelectableTheme('nope', ['christmas']), 'classic');
    assert.equal(resolveSelectableTheme('christmas', ['christmas']), 'christmas');
    assert.equal(resolveSelectableTheme('barry', []), 'classic');
    assert.equal(resolveSelectableTheme('barry', ['barry']), 'barry');
  });

  it('merges purchase lists without duplicates', () => {
    assert.deepEqual(
      mergeOwnedThemes(['thanksgiving'], ownedThemesFromPurchases([
        { productId: CHRISTMAS_THEME_PRODUCT_ID },
        { productId: THANKSGIVING_THEME_PRODUCT_ID },
      ])),
      ['thanksgiving', 'christmas'],
    );
  });
});
