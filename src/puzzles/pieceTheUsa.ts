import {
  USA_CONTIGUOUS_SLOTS,
  USA_MAP_HEIGHT,
  USA_MAP_WIDTH,
  type UsaMapSlot,
} from '../data/usaContiguousMap';

export const MIN_MAP_HIT_PT = 36;
export const MAP_MIN_SCALE = 1;
export const MAP_MAX_SCALE = 6;

export const NORTHEAST_CODES = [
  'ME',
  'NH',
  'VT',
  'MA',
  'RI',
  'CT',
  'NY',
  'NJ',
  'PA',
  'DE',
  'MD',
] as const;

export function trayOrder(slots: UsaMapSlot[] = USA_CONTIGUOUS_SLOTS): string[] {
  return [...slots].sort((a, b) => b.area - a.area).map((slot) => slot.code);
}

export function slotByCode(
  code: string,
  slots: UsaMapSlot[] = USA_CONTIGUOUS_SLOTS,
): UsaMapSlot | undefined {
  return slots.find((slot) => slot.code === code);
}

export function northeastBounds(slots: UsaMapSlot[] = USA_CONTIGUOUS_SLOTS): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const northeast = new Set<string>(NORTHEAST_CODES);
  const region = slots.filter((slot) => northeast.has(slot.code));
  const x = Math.min(...region.map((slot) => slot.x));
  const y = Math.min(...region.map((slot) => slot.y));
  const right = Math.max(...region.map((slot) => slot.x + slot.width));
  const bottom = Math.max(...region.map((slot) => slot.y + slot.height));
  return { x, y, width: right - x, height: bottom - y };
}

/** Image pixels that correspond to `MIN_MAP_HIT_PT` on screen at this zoom. */
export function hitPadImagePx(layoutWidth: number, scale: number): number {
  const ptPerImage = (layoutWidth / USA_MAP_WIDTH) * scale;
  if (ptPerImage <= 0) {
    return MIN_MAP_HIT_PT;
  }
  return MIN_MAP_HIT_PT / ptPerImage;
}

export function slotScreenSize(
  slot: UsaMapSlot,
  layoutWidth: number,
  scale: number,
): { width: number; height: number } {
  const ptPerImage = (layoutWidth / USA_MAP_WIDTH) * scale;
  return { width: slot.width * ptPerImage, height: slot.height * ptPerImage };
}

export function hitTestSlot(
  imageX: number,
  imageY: number,
  unfilled: UsaMapSlot[],
  padImage: number,
): UsaMapSlot | null {
  const hits: UsaMapSlot[] = [];
  for (const slot of unfilled) {
    const halfW = Math.max(slot.width / 2, padImage / 2);
    const halfH = Math.max(slot.height / 2, padImage / 2);
    if (
      imageX >= slot.cx - halfW &&
      imageX <= slot.cx + halfW &&
      imageY >= slot.cy - halfH &&
      imageY <= slot.cy + halfH
    ) {
      hits.push(slot);
    }
  }
  if (hits.length === 0) {
    return null;
  }
  hits.sort((a, b) => {
    const da = (a.cx - imageX) ** 2 + (a.cy - imageY) ** 2;
    const db = (b.cx - imageX) ** 2 + (b.cy - imageY) ** 2;
    if (da !== db) {
      return da - db;
    }
    return a.area - b.area;
  });
  return hits[0] ?? null;
}

export function placePiece(
  placed: ReadonlySet<string>,
  pieceCode: string,
  slotCode: string,
): { ok: true; placed: Set<string> } | { ok: false } {
  if (placed.has(slotCode) || placed.has(pieceCode)) {
    return { ok: false };
  }
  if (pieceCode !== slotCode) {
    return { ok: false };
  }
  const next = new Set(placed);
  next.add(pieceCode);
  return { ok: true, placed: next };
}

export function isMapSolved(placed: ReadonlySet<string>, total = USA_CONTIGUOUS_SLOTS.length): boolean {
  return placed.size >= total;
}

export function boardLayoutHeight(layoutWidth: number): number {
  return (layoutWidth * USA_MAP_HEIGHT) / USA_MAP_WIDTH;
}

export function viewToImage(
  viewX: number,
  viewY: number,
  layoutWidth: number,
  layoutHeight: number,
  scale: number,
  translateX: number,
  translateY: number,
): { x: number; y: number } {
  const centerX = layoutWidth / 2;
  const centerY = layoutHeight / 2;
  const boardX = (viewX - translateX - centerX) / scale + centerX;
  const boardY = (viewY - translateY - centerY) / scale + centerY;
  return {
    x: (boardX / layoutWidth) * USA_MAP_WIDTH,
    y: (boardY / layoutHeight) * USA_MAP_HEIGHT,
  };
}

export function fitTransform(
  rect: { x: number; y: number; width: number; height: number },
  layoutWidth: number,
  layoutHeight: number,
  padding = 0.12,
): { scale: number; translateX: number; translateY: number } {
  const viewX = (rect.x / USA_MAP_WIDTH) * layoutWidth;
  const viewY = (rect.y / USA_MAP_HEIGHT) * layoutHeight;
  const viewW = (rect.width / USA_MAP_WIDTH) * layoutWidth;
  const viewH = (rect.height / USA_MAP_HEIGHT) * layoutHeight;
  const scale = Math.min(
    MAP_MAX_SCALE,
    Math.max(MAP_MIN_SCALE, Math.max(layoutWidth / viewW, layoutHeight / viewH) * (1 - padding)),
  );
  const rectCx = viewX + viewW / 2;
  const rectCy = viewY + viewH / 2;
  const centerX = layoutWidth / 2;
  const centerY = layoutHeight / 2;
  return {
    scale,
    translateX: -(rectCx - centerX) * scale,
    translateY: -(rectCy - centerY) * scale,
  };
}
