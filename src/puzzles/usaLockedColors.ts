import { STATE_NEIGHBORS } from '../trivia/guessTheState';
import { USA_CONTIGUOUS_SLOTS } from '../data/usaContiguousMap';

/** Loose piece fill from `scripts/generate-usa-contiguous-map.mjs` (`PIECE_FILL`). */
export const USA_LOOSE_FILL = '#3BCA6E';
export const USA_LOOSE_STROKE = '#2BA85A';
export const USA_LOCK_TINT_MS = 250;

export type UsaLockedSwatch = {
  fill: string;
  border: string;
};

/** Picture-book map colors, all distinct from the loose green. */
export const USA_LOCKED_PALETTE: readonly UsaLockedSwatch[] = [
  { fill: '#F0C060', border: '#C4922E' },
  { fill: '#F18A3C', border: '#C45C18' },
  { fill: '#8B6CC1', border: '#5E4494' },
  { fill: '#3FA9F5', border: '#1F7CC4' },
  { fill: '#F25B88', border: '#C43A66' },
  { fill: '#2EC4B6', border: '#1A8F85' },
];

const CONTIGUOUS = new Set(USA_CONTIGUOUS_SLOTS.map((slot) => slot.code));

export function contiguousNeighbors(code: string): string[] {
  return (STATE_NEIGHBORS[code] ?? []).filter((neighbor) => CONTIGUOUS.has(neighbor));
}

/** Greedy coloring: highest-degree states first so neighbors stay unique. */
export function assignLockedColorIndexes(
  codes: string[] = USA_CONTIGUOUS_SLOTS.map((slot) => slot.code),
  paletteSize: number = USA_LOCKED_PALETTE.length,
): Record<string, number> {
  const ranked = [...codes].sort((a, b) => {
    const degree = contiguousNeighbors(b).length - contiguousNeighbors(a).length;
    if (degree !== 0) {
      return degree;
    }
    return a.localeCompare(b);
  });
  const indexByCode: Record<string, number> = {};
  for (const code of ranked) {
    const used = new Set(
      contiguousNeighbors(code)
        .map((neighbor) => indexByCode[neighbor])
        .filter((index): index is number => index !== undefined),
    );
    let next = 0;
    while (used.has(next) && next < paletteSize) {
      next += 1;
    }
    if (next >= paletteSize) {
      throw new Error(`Need more than ${paletteSize} locked colors for ${code}`);
    }
    indexByCode[code] = next;
  }
  return indexByCode;
}

const INDEX_BY_CODE = assignLockedColorIndexes();

export const USA_LOCKED_SWATCH_BY_CODE: Record<string, UsaLockedSwatch> = Object.fromEntries(
  Object.entries(INDEX_BY_CODE).map(([code, index]) => [code, USA_LOCKED_PALETTE[index]]),
);
