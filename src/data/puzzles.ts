import type { ImageSourcePropType } from 'react-native';
import type { SignPostColor } from '../theme/brand';

export type PuzzleEntry = {
  id: string;
  label: string;
  color: SignPostColor;
  icon: ImageSourcePropType;
  route: '/puzzles/guess-the-state';
};

/** Puzzles picker. Add the next puzzle as another tile. */
export const PUZZLES: PuzzleEntry[] = [
  {
    id: 'guess-the-state',
    label: 'Guess the State',
    color: 'green',
    icon: require('../../assets/branding/play/puzzles.png'),
    route: '/puzzles/guess-the-state',
  },
];
