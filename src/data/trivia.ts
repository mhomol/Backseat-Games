import type { ImageSourcePropType } from 'react-native';
import type { SignPostColor } from '../theme/brand';

export type TriviaEntry = {
  id: string;
  label: string;
  color: SignPostColor;
  icon: ImageSourcePropType;
  route: '/trivia/guess-the-state';
};

/** Trivia picker. Add the next trivia game as another tile. */
export const TRIVIA: TriviaEntry[] = [
  {
    id: 'guess-the-state',
    label: 'Guess the State',
    color: 'blue',
    icon: require('../../assets/branding/play/puzzles.png'),
    route: '/trivia/guess-the-state',
  },
];
