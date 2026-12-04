import type { ImageSourcePropType } from 'react-native';
import type { SignPostColor } from '../theme/brand';

export type PlayCategoryId = 'road-trip' | 'puzzles' | 'trivia';

export type PlayCategory = {
  id: PlayCategoryId;
  label: string;
  color: SignPostColor;
  icon: ImageSourcePropType;
  route: '/host/setup' | '/puzzles' | '/trivia';
};

/** Home > Start a Game. Add Arcade later as another tile; extra tiles wrap. */
export const PLAY_CATEGORIES: PlayCategory[] = [
  {
    id: 'road-trip',
    label: 'Road Trip games',
    color: 'pink',
    icon: require('../../assets/branding/play/road-trip.png'),
    route: '/host/setup',
  },
  {
    id: 'puzzles',
    label: 'Puzzles',
    color: 'green',
    icon: require('../../assets/branding/play/puzzles.png'),
    route: '/puzzles',
  },
  {
    id: 'trivia',
    label: 'Trivia',
    color: 'blue',
    // Placeholder until assets/branding/play/trivia.png lands.
    icon: require('../../assets/branding/play/puzzles.png'),
    route: '/trivia',
  },
];
