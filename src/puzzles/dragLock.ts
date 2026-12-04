export const USA_SNAP_PT = 28;
export const MURAL_SNAP_PT = 22;
/** Extra hit padding in screen points around an unlocked piece (visual size unchanged). */
export const PIECE_HIT_SLOP_PT = 10;

export type Point = { x: number; y: number };

export type Size = { width: number; height: number };

export function hypotDistance(ax: number, ay: number, bx: number, by: number): number {
  'worklet';
  return Math.hypot(ax - bx, ay - by);
}

/** `snapPt` is in the same space as the coordinates (board layout points). */
export function shouldLock(
  x: number,
  y: number,
  homeX: number,
  homeY: number,
  snapPt: number,
): boolean {
  'worklet';
  return hypotDistance(x, y, homeX, homeY) <= snapPt;
}

/** Convert a screen-point snap (or hit) radius into board layout units at this zoom. */
export function screenPtToBoard(pt: number, scale: number): number {
  'worklet';
  const safe = scale > 0.001 ? scale : 1;
  return pt / safe;
}

export function scatterPosition(
  box: Size,
  playground: Size,
  home: Point,
  minHomeDistance: number,
  random: () => number,
): Point {
  const minX = -box.width * 0.2;
  const minY = -box.height * 0.2;
  const maxX = playground.width - box.width * 0.8;
  const maxY = playground.height - box.height * 0.8;
  const spanX = Math.max(8, maxX - minX);
  const spanY = Math.max(8, maxY - minY);
  let x = minX + random() * spanX;
  let y = minY + random() * spanY;
  let guard = 0;
  while (hypotDistance(x, y, home.x, home.y) < minHomeDistance && guard < 40) {
    x = minX + random() * spanX;
    y = minY + random() * spanY;
    guard += 1;
  }
  if (hypotDistance(x, y, home.x, home.y) < minHomeDistance) {
    x = x >= home.x ? home.x + minHomeDistance : home.x - minHomeDistance;
    y = y >= home.y ? home.y + minHomeDistance : home.y - minHomeDistance;
  }
  return { x, y };
}

/** Larger area → smaller z-index so tiny pieces start on top of the pile. */
export function zIndicesSmallOnTop(areas: number[]): number[] {
  const ranked = areas.map((area, index) => ({ area, index }));
  ranked.sort((a, b) => b.area - a.area || a.index - b.index);
  const z = Array.from({ length: areas.length }, () => 1);
  ranked.forEach((item, rank) => {
    z[item.index] = rank + 1;
  });
  return z;
}

export function bringToFront(zIndices: number[], index: number): number[] {
  if (index < 0 || index >= zIndices.length) {
    return zIndices;
  }
  const max = zIndices.reduce((current, value) => Math.max(current, value), 0);
  const next = [...zIndices];
  next[index] = max + 1;
  return next;
}
