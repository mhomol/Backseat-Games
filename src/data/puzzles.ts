export type PuzzleEntry = {
  id: string;
  label: string;
  color: 'pink' | 'green' | 'blue';
  route: '/puzzles/guess-the-state';
};

/** Puzzles picker. Add the next puzzle as another row. */
export const PUZZLES: PuzzleEntry[] = [
  {
    id: 'guess-the-state',
    label: 'Guess the State',
    color: 'blue',
    route: '/puzzles/guess-the-state',
  },
];
