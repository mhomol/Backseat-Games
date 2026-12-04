import type { ImageSourcePropType } from 'react-native';
import type { SignPostColor } from '../theme/brand';

export type PuzzleEntry = {
  id: string;
  label: string;
  color: SignPostColor;
  icon: ImageSourcePropType;
  route: '/puzzles/fix-the-mural';
};

/** Puzzles picker. Add the next puzzle as another tile. */
export const PUZZLES: PuzzleEntry[] = [
  {
    id: 'fix-the-mural',
    label: 'Fix the Mural',
    color: 'green',
    icon: require('../../assets/branding/play/puzzles.png'),
    route: '/puzzles/fix-the-mural',
  },
];
