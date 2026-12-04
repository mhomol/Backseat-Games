import type { ImageSourcePropType } from 'react-native';
import type { SignPostColor } from '../theme/brand';

export type PuzzleEntry = {
  id: string;
  label: string;
  color: SignPostColor;
  icon: ImageSourcePropType;
  route: '/puzzles/fix-the-mural' | '/puzzles/piece-the-usa';
};

/** Puzzles picker. Add the next puzzle as another tile. */
export const PUZZLES: PuzzleEntry[] = [
  {
    id: 'fix-the-mural',
    label: 'Fix the Mural',
    color: 'green',
    icon: require('../../assets/branding/games/fix-the-mural.png'),
    route: '/puzzles/fix-the-mural',
  },
  {
    id: 'piece-the-usa',
    label: 'Piece the USA',
    color: 'green',
    icon: require('../../assets/branding/games/piece-the-usa.png'),
    route: '/puzzles/piece-the-usa',
  },
];
