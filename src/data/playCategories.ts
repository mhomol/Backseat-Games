import type { ImageSourcePropType } from 'react-native';
import type { SignPostColor } from '../theme/brand';

export type PlayCategoryId = 'road-trip' | 'puzzles';

export type PlayCategory = {
  id: PlayCategoryId;
  label: string;
  color: SignPostColor;
  icon: ImageSourcePropType;
  route: '/host/setup' | '/puzzles';
};

/** Home > Start a Game. Add Arcade later as another tile; the row wraps. */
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
];
