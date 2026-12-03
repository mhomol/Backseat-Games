import { US_STATE_BY_CODE, US_STATE_CODES, type UsState } from '../data/usStates';

export const ROUNDS_PER_MATCH = 10;
export const CHOICES_PER_ROUND = 4;

export type GuessChoice = UsState;

export type GuessRound = {
  index: number;
  answer: GuessChoice;
  choices: GuessChoice[];
};

export type GuessMatch = {
  rounds: GuessRound[];
};

/** Neighbors first so distractors feel like a road trip, not a random atlas. */
export const STATE_NEIGHBORS: Record<string, string[]> = {
  AL: ['MS', 'TN', 'GA', 'FL'],
  AK: [],
  AZ: ['CA', 'NV', 'UT', 'CO', 'NM'],
  AR: ['MO', 'TN', 'MS', 'LA', 'TX', 'OK'],
  CA: ['OR', 'NV', 'AZ'],
  CO: ['WY', 'NE', 'KS', 'OK', 'NM', 'UT', 'AZ'],
  CT: ['NY', 'MA', 'RI'],
  DE: ['MD', 'PA', 'NJ'],
  FL: ['AL', 'GA'],
  GA: ['FL', 'AL', 'TN', 'NC', 'SC'],
  HI: [],
  ID: ['WA', 'OR', 'NV', 'UT', 'WY', 'MT'],
  IL: ['WI', 'IA', 'MO', 'KY', 'IN'],
  IN: ['MI', 'OH', 'KY', 'IL'],
  IA: ['MN', 'WI', 'IL', 'MO', 'NE', 'SD'],
  KS: ['NE', 'MO', 'OK', 'CO'],
  KY: ['IL', 'IN', 'OH', 'WV', 'VA', 'TN', 'MO'],
  LA: ['TX', 'AR', 'MS'],
  ME: ['NH'],
  MD: ['PA', 'DE', 'VA', 'WV'],
  MA: ['NY', 'VT', 'NH', 'RI', 'CT'],
  MI: ['OH', 'IN', 'WI'],
  MN: ['WI', 'IA', 'SD', 'ND'],
  MS: ['LA', 'AR', 'TN', 'AL'],
  MO: ['IA', 'IL', 'KY', 'TN', 'AR', 'OK', 'KS', 'NE'],
  MT: ['ID', 'WY', 'SD', 'ND'],
  NE: ['SD', 'IA', 'MO', 'KS', 'CO', 'WY'],
  NV: ['OR', 'ID', 'UT', 'AZ', 'CA'],
  NH: ['ME', 'MA', 'VT'],
  NJ: ['NY', 'DE', 'PA'],
  NM: ['AZ', 'UT', 'CO', 'OK', 'TX'],
  NY: ['PA', 'NJ', 'CT', 'MA', 'VT'],
  NC: ['VA', 'TN', 'GA', 'SC'],
  ND: ['MT', 'SD', 'MN'],
  OH: ['PA', 'WV', 'KY', 'IN', 'MI'],
  OK: ['KS', 'MO', 'AR', 'TX', 'NM', 'CO'],
  OR: ['WA', 'ID', 'NV', 'CA'],
  PA: ['NY', 'NJ', 'DE', 'MD', 'WV', 'OH'],
  RI: ['CT', 'MA'],
  SC: ['NC', 'GA'],
  SD: ['ND', 'MN', 'IA', 'NE', 'WY', 'MT'],
  TN: ['KY', 'VA', 'NC', 'GA', 'AL', 'MS', 'AR', 'MO'],
  TX: ['NM', 'OK', 'AR', 'LA'],
  UT: ['ID', 'WY', 'CO', 'NM', 'AZ', 'NV'],
  VT: ['NY', 'MA', 'NH'],
  VA: ['MD', 'WV', 'KY', 'TN', 'NC'],
  WA: ['OR', 'ID'],
  WV: ['OH', 'PA', 'MD', 'VA', 'KY'],
  WI: ['MN', 'IA', 'IL', 'MI'],
  WY: ['MT', 'SD', 'NE', 'CO', 'UT', 'ID'],
};

/** Extra lookalikes the neighbor list may miss (rectangles, twins). */
export const SIMILAR_SHAPES: Record<string, string[]> = {
  CO: ['WY', 'NM', 'KS', 'UT'],
  WY: ['CO', 'NM', 'ND'],
  NM: ['CO', 'WY', 'UT'],
  KS: ['NE', 'ND', 'SD', 'CO'],
  NE: ['KS', 'SD', 'ND'],
  ND: ['SD', 'KS', 'NE'],
  SD: ['ND', 'NE', 'KS'],
  AL: ['MS'],
  MS: ['AL'],
  WA: ['OR'],
  OR: ['WA'],
  VT: ['NH'],
  NH: ['VT'],
  NC: ['VA', 'TN'],
  VA: ['NC'],
  IL: ['IN'],
  IN: ['IL'],
};

export function shuffleInPlace<T>(items: T[], random: () => number): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const swap = items[i];
    items[i] = items[j];
    items[j] = swap;
  }
  return items;
}

function stateFor(code: string): GuessChoice {
  const state = US_STATE_BY_CODE[code];
  if (!state) {
    throw new Error(`Unknown US state ${code}`);
  }
  return state;
}

export function preferredDistractors(answerCode: string): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const code of [...(SIMILAR_SHAPES[answerCode] ?? []), ...(STATE_NEIGHBORS[answerCode] ?? [])]) {
    if (code === answerCode || seen.has(code) || !US_STATE_BY_CODE[code]) {
      continue;
    }
    seen.add(code);
    ordered.push(code);
  }
  return ordered;
}

export function pickChoices(
  answerCode: string,
  random: () => number = Math.random,
): GuessChoice[] {
  const preferred = shuffleInPlace([...preferredDistractors(answerCode)], random);
  const rest = shuffleInPlace(
    US_STATE_CODES.filter((code) => code !== answerCode && !preferred.includes(code)),
    random,
  );
  const distractors = [...preferred, ...rest].slice(0, CHOICES_PER_ROUND - 1);
  return shuffleInPlace([stateFor(answerCode), ...distractors.map(stateFor)], random);
}

export function createGuessMatch(random: () => number = Math.random): GuessMatch {
  const answers = shuffleInPlace([...US_STATE_CODES], random).slice(0, ROUNDS_PER_MATCH);
  return {
    rounds: answers.map((code, index) => ({
      index,
      answer: stateFor(code),
      choices: pickChoices(code, random),
    })),
  };
}

export function scoreGuesses(correctFlags: boolean[]): { correct: number; total: number } {
  return {
    correct: correctFlags.filter(Boolean).length,
    total: correctFlags.length,
  };
}
