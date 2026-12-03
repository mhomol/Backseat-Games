export type PlayCategoryId = 'road-trip' | 'puzzles';

export type PlayCategory = {
  id: PlayCategoryId;
  label: string;
  color: 'pink' | 'green' | 'blue';
  route: '/host/setup' | '/puzzles';
};

/** Home > Start a Game. Add Arcade later as another row, not a new layout. */
export const PLAY_CATEGORIES: PlayCategory[] = [
  {
    id: 'road-trip',
    label: 'Road Trip games',
    color: 'pink',
    route: '/host/setup',
  },
  {
    id: 'puzzles',
    label: 'Puzzles',
    color: 'green',
    route: '/puzzles',
  },
];
