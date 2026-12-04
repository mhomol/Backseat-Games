import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { USA_CONTIGUOUS_SLOTS } from '../data/usaContiguousMap';
import {
  boardLayoutHeight,
  fitTransform,
  hitPadImagePx,
  hitTestSlot,
  isMapSolved,
  MIN_MAP_HIT_PT,
  northeastBounds,
  NORTHEAST_CODES,
  placePiece,
  slotScreenSize,
  trayOrder,
} from './pieceTheUsa';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');
const mapDir = join(repoRoot, 'assets/maps/usa-contiguous');

describe('pieceTheUsa', () => {
  it('has 48 contiguous slots and no AK/HI', () => {
    assert.equal(USA_CONTIGUOUS_SLOTS.length, 48);
    assert.equal(USA_CONTIGUOUS_SLOTS.some((slot) => slot.code === 'AK'), false);
    assert.equal(USA_CONTIGUOUS_SLOTS.some((slot) => slot.code === 'HI'), false);
    assert.equal(USA_CONTIGUOUS_SLOTS.some((slot) => slot.code === 'CA'), true);
  });

  it('bundles the board and a piece PNG for every slot', () => {
    assert.equal(existsSync(join(mapDir, 'board.png')), true);
    for (const slot of USA_CONTIGUOUS_SLOTS) {
      assert.equal(existsSync(join(mapDir, 'pieces', `${slot.code}.png`)), true, slot.code);
    }
  });

  it('uses a dissolved silhouette board with transparent outside pixels', async () => {
    const { data, info } = await sharp(join(mapDir, 'board.png'))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let transparent = 0;
    let opaque = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 16) {
        transparent += 1;
      } else if (data[i + 3] > 200) {
        opaque += 1;
      }
    }
    assert.equal(info.channels, 4);
    assert.ok(transparent > info.width * info.height * 0.2, `transparent ${transparent}`);
    assert.ok(opaque > info.width * info.height * 0.2, `opaque ${opaque}`);
  });

  it('orders the tray biggest-first', () => {
    const order = trayOrder();
    assert.equal(order.length, 48);
    assert.equal(order[0], 'TX');
    const ri = order.indexOf('RI');
    const ca = order.indexOf('CA');
    assert.ok(ca < ri);
  });

  it('accepts a matching placement and rejects a miss', () => {
    const empty = new Set<string>();
    const miss = placePiece(empty, 'CA', 'NV');
    assert.equal(miss.ok, false);
    const hit = placePiece(empty, 'CA', 'CA');
    assert.equal(hit.ok, true);
    if (hit.ok) {
      assert.equal(hit.placed.has('CA'), true);
      assert.equal(isMapSolved(hit.placed, 1), true);
      assert.equal(isMapSolved(hit.placed, 48), false);
    }
  });

  it('needs zoom for Rhode Island to reach a 36pt target on a 375pt phone', () => {
    const layoutWidth = 375 - 16 * 2;
    const ri = USA_CONTIGUOUS_SLOTS.find((slot) => slot.code === 'RI');
    assert.ok(ri);
    const atOne = slotScreenSize(ri, layoutWidth, 1);
    const atFive = slotScreenSize(ri, layoutWidth, 5);
    assert.ok(atOne.width < MIN_MAP_HIT_PT, `RI width at 1x ${atOne.width}`);
    assert.ok(atOne.height < MIN_MAP_HIT_PT, `RI height at 1x ${atOne.height}`);
    assert.ok(atFive.width >= MIN_MAP_HIT_PT, `RI width at 5x ${atFive.width}`);
  });

  it('pads tiny slots and still prefers the closer centroid', () => {
    const layoutWidth = 343;
    const pad = hitPadImagePx(layoutWidth, 1);
    const ri = USA_CONTIGUOUS_SLOTS.find((slot) => slot.code === 'RI');
    const ct = USA_CONTIGUOUS_SLOTS.find((slot) => slot.code === 'CT');
    assert.ok(ri && ct);
    const hit = hitTestSlot(ri.cx, ri.cy, [ri, ct], pad);
    assert.equal(hit?.code, 'RI');
  });

  it('fits the Northeast region to a zoomed transform', () => {
    const layoutWidth = 343;
    const layoutHeight = boardLayoutHeight(layoutWidth);
    const fitted = fitTransform(northeastBounds(), layoutWidth, layoutHeight);
    assert.ok(fitted.scale > 3.5);
    assert.ok(fitted.scale <= 6);
    assert.equal(NORTHEAST_CODES.includes('RI'), true);
  });
});
