export type SkyFlyer = 'plane' | 'sleigh' | 'balloon' | 'witch' | 'paperplane';
export type SkyBird = 'bird' | 'turkey' | 'dove' | 'raven' | 'robin';
export type GroundCritter = 'gopher' | 'fox' | 'reindeer' | 'ghost' | 'corgi';

export type AmbientCritterSet = {
  skyFlyer: SkyFlyer;
  skyBird: SkyBird;
  groundCritter: GroundCritter;
};

export const CRITTERS_BY_THEME: Record<string, AmbientCritterSet> = {
  classic: { skyFlyer: 'plane', skyBird: 'bird', groundCritter: 'gopher' },
  thanksgiving: { skyFlyer: 'balloon', skyBird: 'turkey', groundCritter: 'fox' },
  christmas: { skyFlyer: 'sleigh', skyBird: 'dove', groundCritter: 'reindeer' },
  halloween: { skyFlyer: 'witch', skyBird: 'raven', groundCritter: 'ghost' },
  barry: { skyFlyer: 'paperplane', skyBird: 'robin', groundCritter: 'corgi' },
};

export function crittersForThemeId(themeId: string): AmbientCritterSet {
  return CRITTERS_BY_THEME[themeId] ?? CRITTERS_BY_THEME.classic!;
}
