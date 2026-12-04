import { US_STATE_CODES } from './usStates';

/** Official capital city for each of the 50 US states. */
export const US_STATE_CAPITALS: Record<string, string> = {
  AL: 'Montgomery',
  AK: 'Juneau',
  AZ: 'Phoenix',
  AR: 'Little Rock',
  CA: 'Sacramento',
  CO: 'Denver',
  CT: 'Hartford',
  DE: 'Dover',
  FL: 'Tallahassee',
  GA: 'Atlanta',
  HI: 'Honolulu',
  ID: 'Boise',
  IL: 'Springfield',
  IN: 'Indianapolis',
  IA: 'Des Moines',
  KS: 'Topeka',
  KY: 'Frankfort',
  LA: 'Baton Rouge',
  ME: 'Augusta',
  MD: 'Annapolis',
  MA: 'Boston',
  MI: 'Lansing',
  MN: 'St. Paul',
  MS: 'Jackson',
  MO: 'Jefferson City',
  MT: 'Helena',
  NE: 'Lincoln',
  NV: 'Carson City',
  NH: 'Concord',
  NJ: 'Trenton',
  NM: 'Santa Fe',
  NY: 'Albany',
  NC: 'Raleigh',
  ND: 'Bismarck',
  OH: 'Columbus',
  OK: 'Oklahoma City',
  OR: 'Salem',
  PA: 'Harrisburg',
  RI: 'Providence',
  SC: 'Columbia',
  SD: 'Pierre',
  TN: 'Nashville',
  TX: 'Austin',
  UT: 'Salt Lake City',
  VT: 'Montpelier',
  VA: 'Richmond',
  WA: 'Olympia',
  WV: 'Charleston',
  WI: 'Madison',
  WY: 'Cheyenne',
};

/**
 * Famous non-capital cities used as an occasional trap (at most one per round).
 * Keys are the state the outline belongs to.
 */
export const BIG_CITY_TRAPS: Record<string, string> = {
  AK: 'Anchorage',
  CA: 'Los Angeles',
  FL: 'Miami',
  IL: 'Chicago',
  LA: 'New Orleans',
  MD: 'Baltimore',
  ME: 'Portland',
  MI: 'Detroit',
  MN: 'Minneapolis',
  MO: 'Kansas City',
  NV: 'Las Vegas',
  NY: 'New York City',
  OR: 'Portland',
  PA: 'Philadelphia',
  TX: 'Houston',
  WA: 'Seattle',
};

export const CITY_TRAP_CHANCE = 1 / 3;

export function capitalFor(code: string): string {
  const capital = US_STATE_CAPITALS[code];
  if (!capital) {
    throw new Error(`No capital listed for ${code}`);
  }
  return capital;
}

export function assertCapitalsComplete(): void {
  for (const code of US_STATE_CODES) {
    capitalFor(code);
  }
}
