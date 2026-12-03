import platesData from './plates.json';
import type { Plate } from '../types/game';

const plates = platesData as Plate[];

export type UsState = {
  code: string;
  name: string;
};

export const US_STATES: UsState[] = plates
  .filter((plate) => plate.region === 'US')
  .map((plate) => ({ code: plate.code, name: plate.name }));

export const US_STATE_BY_CODE = Object.fromEntries(
  US_STATES.map((state) => [state.code, state]),
) as Record<string, UsState>;

export const US_STATE_CODES = US_STATES.map((state) => state.code);
