import { CITY_TRAP_CHANCE, BIG_CITY_TRAPS, capitalFor } from '../data/usCapitals';
import { US_STATE_BY_CODE, US_STATE_CODES } from '../data/usStates';
import { shuffleInPlace } from '../utils/shuffle';
import { CHOICES_PER_ROUND, ROUNDS_PER_MATCH, STATE_NEIGHBORS } from './guessTheState';

export type CapitalOption = {
  id: string;
  label: string;
  isAnswer: boolean;
};

export type CapitalRound = {
  index: number;
  answerCode: string;
  answerName: string;
  answerCapital: string;
  usedCityTrap: boolean;
  choices: CapitalOption[];
};

export type CapitalMatch = {
  rounds: CapitalRound[];
};

function neighborCapitalCodes(answerCode: string): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const code of STATE_NEIGHBORS[answerCode] ?? []) {
    if (code === answerCode || seen.has(code) || !US_STATE_BY_CODE[code]) {
      continue;
    }
    seen.add(code);
    ordered.push(code);
  }
  return ordered;
}

export function pickCapitalChoices(
  answerCode: string,
  random: () => number = Math.random,
): { choices: CapitalOption[]; usedCityTrap: boolean } {
  const answer = US_STATE_BY_CODE[answerCode];
  if (!answer) {
    throw new Error(`Unknown US state ${answerCode}`);
  }
  const answerCapital = capitalFor(answerCode);
  const usedLabels = new Set([answerCapital]);
  const options: CapitalOption[] = [
    { id: `capital:${answerCode}`, label: answerCapital, isAnswer: true },
  ];

  const trap = BIG_CITY_TRAPS[answerCode];
  const usedCityTrap = Boolean(trap) && random() < CITY_TRAP_CHANCE && !usedLabels.has(trap);
  if (usedCityTrap && trap) {
    usedLabels.add(trap);
    options.push({ id: `city:${answerCode}:${trap}`, label: trap, isAnswer: false });
  }

  const neighborCodes = shuffleInPlace([...neighborCapitalCodes(answerCode)], random);
  const restCodes = shuffleInPlace(
    US_STATE_CODES.filter((code) => code !== answerCode && !neighborCodes.includes(code)),
    random,
  );

  for (const code of [...neighborCodes, ...restCodes]) {
    if (options.length >= CHOICES_PER_ROUND) {
      break;
    }
    const label = capitalFor(code);
    if (usedLabels.has(label)) {
      continue;
    }
    usedLabels.add(label);
    options.push({ id: `capital:${code}`, label, isAnswer: false });
  }

  if (options.length < CHOICES_PER_ROUND) {
    throw new Error(`Could not build four capital choices for ${answerCode}`);
  }

  return {
    choices: shuffleInPlace(options, random),
    usedCityTrap,
  };
}

export function createCapitalMatch(random: () => number = Math.random): CapitalMatch {
  const answers = shuffleInPlace([...US_STATE_CODES], random).slice(0, ROUNDS_PER_MATCH);
  return {
    rounds: answers.map((code, index) => {
      const state = US_STATE_BY_CODE[code];
      if (!state) {
        throw new Error(`Unknown US state ${code}`);
      }
      const picked = pickCapitalChoices(code, random);
      return {
        index,
        answerCode: code,
        answerName: state.name,
        answerCapital: capitalFor(code),
        usedCityTrap: picked.usedCityTrap,
        choices: picked.choices,
      };
    }),
  };
}
