import { plates } from '../data';
import { shuffleInPlace } from '../utils/shuffle';

export type MuralDifficulty = 'easy' | 'medium' | 'hard';

export type MuralGrid = {
  cols: number;
  rows: number;
};

/** 2:1 plate landmark art. Grids keep columns ≈ 2× rows so slices stay near-square. */
export const MURAL_GRIDS: Record<MuralDifficulty, MuralGrid> = {
  easy: { cols: 4, rows: 3 },
  medium: { cols: 6, rows: 4 },
  hard: { cols: 9, rows: 6 },
};

export const MURAL_PLATE_CODES = plates.map((plate) => plate.code);

export const MURAL_IMAGE_ASPECT = 2;

export type MuralPuzzle = {
  plateCode: string;
  cols: number;
  rows: number;
  /** `slots[i]` is the home index of the piece sitting in board slot `i`. */
  slots: number[];
};

export function muralPieceCount(grid: MuralGrid): number {
  return grid.cols * grid.rows;
}

export function identitySlots(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index);
}

export function isMuralSolved(slots: number[]): boolean {
  return slots.every((home, index) => home === index);
}

export function swapMuralSlots(slots: number[], a: number, b: number): number[] {
  if (a === b) {
    return slots;
  }
  const next = [...slots];
  const held = next[a];
  next[a] = next[b];
  next[b] = held;
  return next;
}

export function scrambleSlots(count: number, random: () => number): number[] {
  let slots = shuffleInPlace(identitySlots(count), random);
  let guard = 0;
  while (isMuralSolved(slots) && guard < 20) {
    slots = shuffleInPlace(identitySlots(count), random);
    guard += 1;
  }
  if (isMuralSolved(slots) && count > 1) {
    return swapMuralSlots(slots, 0, 1);
  }
  return slots;
}

export function pickMuralPlateCode(
  random: () => number = Math.random,
  codes: string[] = MURAL_PLATE_CODES,
): string {
  if (codes.length === 0) {
    throw new Error('No mural plate art bundled');
  }
  const index = Math.floor(random() * codes.length);
  const code = codes[index];
  if (!code) {
    throw new Error('No mural plate art bundled');
  }
  return code;
}

export function createMuralPuzzle(
  difficulty: MuralDifficulty,
  random: () => number = Math.random,
  codes: string[] = MURAL_PLATE_CODES,
): MuralPuzzle {
  const grid = MURAL_GRIDS[difficulty];
  return {
    plateCode: pickMuralPlateCode(random, codes),
    cols: grid.cols,
    rows: grid.rows,
    slots: scrambleSlots(muralPieceCount(grid), random),
  };
}

/** Slice size when the board width (including gaps) is `boardWidth`. */
export function muralCellSize(
  boardWidth: number,
  cols: number,
  rows: number,
  gap: number,
): { cellWidth: number; cellHeight: number; boardHeight: number } {
  const cellWidth = (boardWidth - gap * (cols - 1)) / cols;
  const cellHeight = (cellWidth * cols) / (rows * MURAL_IMAGE_ASPECT);
  const boardHeight = cellHeight * rows + gap * (rows - 1);
  return { cellWidth, cellHeight, boardHeight };
}

export function muralGapForDifficulty(difficulty: MuralDifficulty): number {
  return difficulty === 'hard' ? 1 : 2;
}

export function homeCol(homeIndex: number, cols: number): number {
  return homeIndex % cols;
}

export function homeRow(homeIndex: number, cols: number): number {
  return Math.floor(homeIndex / cols);
}
