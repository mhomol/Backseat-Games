import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BIG_CITY_TRAPS, US_STATE_CAPITALS, capitalFor } from '../data/usCapitals';
import { US_STATE_CODES } from '../data/usStates';
import { CHOICES_PER_ROUND, ROUNDS_PER_MATCH } from './guessTheState';
import { createCapitalMatch, pickCapitalChoices } from './stateCapitals';

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

describe('usCapitals', () => {
  it('lists a unique capital for every US state', () => {
    assert.equal(Object.keys(US_STATE_CAPITALS).length, 50);
    const names = US_STATE_CODES.map((code) => capitalFor(code));
    assert.equal(new Set(names).size, 50);
    assert.equal(US_STATE_CAPITALS.IL, 'Springfield');
    assert.equal(US_STATE_CAPITALS.NY, 'Albany');
    assert.equal(US_STATE_CAPITALS.CA, 'Sacramento');
  });

  it('keeps big-city traps off the capital list', () => {
    for (const [code, city] of Object.entries(BIG_CITY_TRAPS)) {
      assert.equal(US_STATE_CAPITALS[code] !== undefined, true, code);
      assert.notEqual(city, US_STATE_CAPITALS[code]);
    }
  });
});

describe('stateCapitals', () => {
  it('builds ten rounds with four unique city labels including the capital', () => {
    const match = createCapitalMatch(seededRandom(9));
    assert.equal(match.rounds.length, ROUNDS_PER_MATCH);
    const answers = match.rounds.map((round) => round.answerCode);
    assert.equal(new Set(answers).size, ROUNDS_PER_MATCH);
    for (const round of match.rounds) {
      assert.equal(round.choices.length, CHOICES_PER_ROUND);
      const labels = round.choices.map((choice) => choice.label);
      assert.equal(new Set(labels).size, CHOICES_PER_ROUND);
      assert.equal(labels.includes(round.answerCapital), true);
      assert.equal(round.choices.filter((choice) => choice.isAnswer).length, 1);
    }
  });

  it('uses at most one city trap and only for the answer state', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const match = createCapitalMatch(seededRandom(seed));
      for (const round of match.rounds) {
        const traps = round.choices.filter((choice) => choice.id.startsWith('city:'));
        assert.ok(traps.length <= 1);
        if (round.usedCityTrap) {
          assert.equal(traps.length, 1);
          assert.equal(traps[0]?.label, BIG_CITY_TRAPS[round.answerCode]);
        } else {
          assert.equal(traps.length, 0);
        }
      }
    }
  });

  it('uses a city trap on about one applicable round in three', () => {
    let applicable = 0;
    let trapped = 0;
    for (let seed = 1; seed <= 80; seed += 1) {
      const match = createCapitalMatch(seededRandom(seed));
      for (const round of match.rounds) {
        if (!BIG_CITY_TRAPS[round.answerCode]) {
          continue;
        }
        applicable += 1;
        if (round.usedCityTrap) {
          trapped += 1;
        }
      }
    }
    const rate = trapped / applicable;
    assert.ok(applicable > 40, `applicable ${applicable}`);
    assert.ok(rate > 0.2 && rate < 0.45, `trap rate ${rate}`);
  });

  it('prefers neighbor capitals among distractors when no trap applies', () => {
    const neighborCaps = ['Helena', 'Pierre', 'Lincoln', 'Denver', 'Salt Lake City', 'Boise'];
    for (let seed = 1; seed <= 12; seed += 1) {
      const picked = pickCapitalChoices('WY', seededRandom(seed));
      assert.equal(picked.usedCityTrap, false);
      const labels = picked.choices.map((choice) => choice.label);
      assert.equal(labels.includes('Cheyenne'), true);
      const neighborHits = labels.filter((label) => neighborCaps.includes(label)).length;
      assert.equal(neighborHits, 3);
    }
  });
});
