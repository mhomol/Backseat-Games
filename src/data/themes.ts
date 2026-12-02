import type { ImageSourcePropType } from 'react-native';
import { sceneryImages, type SceneryVariant } from './brandAssets';
import { gameSceneryRotation, type GameSceneryEntry } from './gameSceneryRotation';
import type { HangmanCharacter, ThemeAmbient, ThemeId, ThemeSeason } from '../types/theme';
import type { PaidThemeId } from '../types/theme';
import {
  BARRY_THEME_PRODUCT_ID,
  CHRISTMAS_THEME_PRODUCT_ID,
  HALLOWEEN_THEME_PRODUCT_ID,
  THANKSGIVING_THEME_PRODUCT_ID,
} from '../types/purchases';
import holidayBingo from './bingo-holiday-items.json';
import type { BingoItem } from '../types/game';
import { BARRY_SEASON_HANGMAN, BARRY_SEASON_SKIES } from './barrySeasonMeta';

export type HeroArt = {
  source: ImageSourcePropType;
  /** Top-of-this-file average. Letterbox + stack header when this hero is showing. */
  sky: string;
};

export type ThemeSeasonLook = {
  /** Loading-shell fallback; use this season's home-hero sample. */
  sky: string;
  hangmanCharacter: HangmanCharacter;
  heroes: Record<SceneryVariant, HeroArt>;
};

export type ThemePack = {
  id: ThemeId;
  name: string;
  productId: string | null;
  /** Fallback chrome (loading shells). Prefer the home-hero sample. */
  sky: string;
  ambient: ThemeAmbient;
  hangmanCharacter: HangmanCharacter;
  freeCenterLabel: string;
  extraBingoItems: BingoItem[];
  /** Empty = use classic game scenery rotation until holiday art is promoted. */
  scenery: GameSceneryEntry[];
  heroes: Record<SceneryVariant, HeroArt>;
  /** When set, `resolveThemePack` overlays the matching season's heroes + Hangman. */
  seasonal?: Record<ThemeSeason, ThemeSeasonLook>;
};

const thanksgivingExtras = holidayBingo.thanksgiving as BingoItem[];
const christmasExtras = holidayBingo.christmas as BingoItem[];
const halloweenExtras = holidayBingo.halloween as BingoItem[];

const classicHeroes: Record<SceneryVariant, HeroArt> = {
  home: { source: sceneryImages.home, sky: '#59B9E1' },
  host: { source: sceneryImages.host, sky: '#5ABAE2' },
  join: { source: sceneryImages.join, sky: '#5BB9E2' },
  lobby: { source: sceneryImages.lobby, sky: '#5BB9E2' },
};

const thanksgivingWaiting = require('../../assets/branding/themes/thanksgiving/waiting-hero.webp');
const thanksgivingLighthouse = require('../../assets/branding/themes/thanksgiving/thanksgiving-lighthouse.webp');
const thanksgivingSmallTown = require('../../assets/branding/themes/thanksgiving/thanksgiving-small-town.webp');
const thanksgivingCornfield = require('../../assets/branding/themes/thanksgiving/thanksgiving-cornfield.webp');
const thanksgivingSunflowers = require('../../assets/branding/themes/thanksgiving/thanksgiving-sunflowers.webp');
const christmasWaiting = require('../../assets/branding/themes/christmas/waiting-hero.webp');
const christmasSanta = require('../../assets/branding/themes/christmas/christmas-santa.webp');
const christmasSnowman = require('../../assets/branding/themes/christmas/christmas-snowman.webp');
const christmasTree = require('../../assets/branding/themes/christmas/christmas-tree.webp');
const christmasDowntown = require('../../assets/branding/themes/christmas/christmas-downtown.webp');

const thanksgivingHome = require('../../assets/branding/themes/thanksgiving/home-hero.webp');
const thanksgivingHost = require('../../assets/branding/themes/thanksgiving/host-hero.webp');
const christmasHome = require('../../assets/branding/themes/christmas/home-hero.webp');
const christmasHost = require('../../assets/branding/themes/christmas/host-hero.webp');
const halloweenWaiting = require('../../assets/branding/themes/halloween/waiting-hero.webp');
const halloweenCemetery = require('../../assets/branding/themes/halloween/halloween-cemetery.webp');
const halloweenHouse = require('../../assets/branding/themes/halloween/halloween-house.webp');
const halloweenMaze = require('../../assets/branding/themes/halloween/halloween-maze.webp');
const halloweenTrickOrTreat = require('../../assets/branding/themes/halloween/halloween-trickortreat.webp');
const halloweenHome = require('../../assets/branding/themes/halloween/home-hero.webp');
const halloweenHost = require('../../assets/branding/themes/halloween/host-hero.webp');
const barrySpringHome = require('../../assets/branding/themes/barry/spring/home-hero.webp');
const barrySpringHost = require('../../assets/branding/themes/barry/spring/host-hero.webp');
const barrySpringWaiting = require('../../assets/branding/themes/barry/spring/waiting-hero.webp');
const barrySummerHome = require('../../assets/branding/themes/barry/summer/home-hero.webp');
const barrySummerHost = require('../../assets/branding/themes/barry/summer/host-hero.webp');
const barrySummerWaiting = require('../../assets/branding/themes/barry/summer/waiting-hero.webp');
const barryFallHome = require('../../assets/branding/themes/barry/fall/home-hero.webp');
const barryFallHost = require('../../assets/branding/themes/barry/fall/host-hero.webp');
const barryFallWaiting = require('../../assets/branding/themes/barry/fall/waiting-hero.webp');
const barryWinterHome = require('../../assets/branding/themes/barry/winter/home-hero.webp');
const barryWinterHost = require('../../assets/branding/themes/barry/winter/host-hero.webp');
const barryWinterWaiting = require('../../assets/branding/themes/barry/winter/waiting-hero.webp');

const thanksgivingHeroes: Record<SceneryVariant, HeroArt> = {
  home: { source: thanksgivingHome, sky: '#FB9D46' },
  host: { source: thanksgivingHost, sky: '#F67E20' },
  join: { source: thanksgivingWaiting, sky: '#FA9B41' },
  lobby: { source: thanksgivingWaiting, sky: '#FA9B41' },
};

const christmasHeroes: Record<SceneryVariant, HeroArt> = {
  home: { source: christmasHome, sky: '#1A2740' },
  host: { source: christmasHost, sky: '#212237' },
  join: { source: christmasWaiting, sky: '#18273F' },
  lobby: { source: christmasWaiting, sky: '#18273F' },
};

const halloweenHeroes: Record<SceneryVariant, HeroArt> = {
  home: { source: halloweenHome, sky: '#62253C' },
  host: { source: halloweenHost, sky: '#150820' },
  join: { source: halloweenWaiting, sky: '#281F1D' },
  lobby: { source: halloweenWaiting, sky: '#281F1D' },
};

function barrySeasonHeroes(
  home: HeroArt['source'],
  host: HeroArt['source'],
  waiting: HeroArt['source'],
  sky: string,
): Record<SceneryVariant, HeroArt> {
  const waitingArt = { source: waiting, sky };
  return {
    home: { source: home, sky },
    host: { source: host, sky },
    join: waitingArt,
    lobby: waitingArt,
  };
}

const barrySeasonal: Record<ThemeSeason, ThemeSeasonLook> = {
  spring: {
    sky: BARRY_SEASON_SKIES.spring.home,
    hangmanCharacter: BARRY_SEASON_HANGMAN.spring,
    heroes: barrySeasonHeroes(
      barrySpringHome,
      barrySpringHost,
      barrySpringWaiting,
      BARRY_SEASON_SKIES.spring.home,
    ),
  },
  summer: {
    sky: BARRY_SEASON_SKIES.summer.home,
    hangmanCharacter: BARRY_SEASON_HANGMAN.summer,
    heroes: barrySeasonHeroes(
      barrySummerHome,
      barrySummerHost,
      barrySummerWaiting,
      BARRY_SEASON_SKIES.summer.home,
    ),
  },
  fall: {
    sky: BARRY_SEASON_SKIES.fall.home,
    hangmanCharacter: BARRY_SEASON_HANGMAN.fall,
    heroes: barrySeasonHeroes(
      barryFallHome,
      barryFallHost,
      barryFallWaiting,
      BARRY_SEASON_SKIES.fall.home,
    ),
  },
  winter: {
    sky: BARRY_SEASON_SKIES.winter.home,
    hangmanCharacter: BARRY_SEASON_HANGMAN.winter,
    heroes: barrySeasonHeroes(
      barryWinterHome,
      barryWinterHost,
      barryWinterWaiting,
      BARRY_SEASON_SKIES.winter.home,
    ),
  },
};

export const themePacks: Record<ThemeId, ThemePack> = {
  classic: {
    id: 'classic',
    name: 'Classic',
    productId: null,
    sky: '#59B9E1',
    ambient: 'classic',
    hangmanCharacter: 'hitchhiker',
    freeCenterLabel: 'Road Trip!',
    extraBingoItems: [],
    scenery: gameSceneryRotation,
    heroes: classicHeroes,
  },
  halloween: {
    id: 'halloween',
    name: 'Halloween',
    productId: HALLOWEEN_THEME_PRODUCT_ID,
    sky: '#62253C',
    ambient: 'halloween',
    hangmanCharacter: 'skeleton',
    freeCenterLabel: 'Trick or Trip!',
    extraBingoItems: halloweenExtras,
    scenery: [
      {
        id: 'halloween-waiting',
        label: 'Halloween cemetery road',
        source: halloweenWaiting,
        sky: '#281F1D',
      },
      {
        id: 'halloween-cemetery',
        label: 'Halloween lightning hill',
        source: halloweenCemetery,
        sky: '#B4100F',
      },
      {
        id: 'halloween-house',
        label: 'Halloween chapel road',
        source: halloweenHouse,
        sky: '#150620',
      },
      {
        id: 'halloween-maze',
        label: 'Halloween corn maze',
        source: halloweenMaze,
        sky: '#312724',
      },
      {
        id: 'halloween-trickortreat',
        label: 'Halloween trick-or-treat street',
        source: halloweenTrickOrTreat,
        sky: '#1E0925',
      },
    ],
    heroes: halloweenHeroes,
  },
  thanksgiving: {
    id: 'thanksgiving',
    name: 'Thanksgiving',
    productId: THANKSGIVING_THEME_PRODUCT_ID,
    sky: '#FB9D46',
    ambient: 'leaves',
    hangmanCharacter: 'pilgrim',
    freeCenterLabel: 'Turkey Trot!',
    extraBingoItems: thanksgivingExtras,
    scenery: [
      {
        id: 'thanksgiving-waiting',
        label: 'Thanksgiving pumpkin road',
        source: thanksgivingWaiting,
        sky: '#FA9B41',
      },
      {
        id: 'thanksgiving-lighthouse',
        label: 'Thanksgiving lighthouse causeway',
        source: thanksgivingLighthouse,
        sky: '#F59D43',
      },
      {
        id: 'thanksgiving-small-town',
        label: 'Thanksgiving small town',
        source: thanksgivingSmallTown,
        sky: '#F69E44',
      },
      {
        id: 'thanksgiving-cornfield',
        label: 'Thanksgiving cornfield',
        source: thanksgivingCornfield,
        sky: '#FBA243',
      },
      {
        id: 'thanksgiving-sunflowers',
        label: 'Thanksgiving sunflower road',
        source: thanksgivingSunflowers,
        sky: '#F79F42',
      },
    ],
    heroes: thanksgivingHeroes,
  },
  christmas: {
    id: 'christmas',
    name: 'Christmas',
    productId: CHRISTMAS_THEME_PRODUCT_ID,
    sky: '#1A2740',
    ambient: 'snow',
    hangmanCharacter: 'snowman',
    freeCenterLabel: 'Holiday Ride!',
    extraBingoItems: christmasExtras,
    scenery: [
      {
        id: 'christmas-waiting',
        label: 'Christmas snow road',
        source: christmasWaiting,
        sky: '#18273F',
      },
      {
        id: 'christmas-santa',
        label: 'Christmas Santa sleigh',
        source: christmasSanta,
        sky: '#1F2F49',
      },
      {
        id: 'christmas-snowman',
        label: 'Christmas cottage snowman',
        source: christmasSnowman,
        sky: '#1A2A42',
      },
      {
        id: 'christmas-tree',
        label: 'Christmas town tree',
        source: christmasTree,
        sky: '#1A2942',
      },
      {
        id: 'christmas-downtown',
        label: 'Christmas downtown',
        source: christmasDowntown,
        sky: '#1A2A42',
      },
    ],
    heroes: christmasHeroes,
  },
  // Unresolved row is a Classic-shaped fallback; `resolveThemePack` overlays a season.
  barry: {
    id: 'barry',
    name: 'Barry',
    productId: BARRY_THEME_PRODUCT_ID,
    sky: '#FEEEBF',
    ambient: 'classic',
    hangmanCharacter: 'barry-spring',
    freeCenterLabel: 'Road Trip!',
    extraBingoItems: [],
    scenery: [],
    heroes: barrySeasonal.spring.heroes,
    seasonal: barrySeasonal,
  },
};

export const PAID_THEME_PACKS: ThemePack[] = [
  themePacks.halloween,
  themePacks.thanksgiving,
  themePacks.christmas,
  themePacks.barry,
];

export function getThemePack(themeId: ThemeId): ThemePack {
  return themePacks[themeId];
}

export function paidThemeIdFromPack(pack: ThemePack): PaidThemeId | null {
  return pack.id === 'classic' ? null : pack.id;
}

export function heroSourceForTheme(
  themeId: ThemeId,
  variant: SceneryVariant,
): ImageSourcePropType {
  return getThemePack(themeId).heroes[variant].source;
}

/** Sky bleed for whatever illustration is actually on screen. */
export function skyForDisplayedArt(
  pack: ThemePack,
  variant: SceneryVariant,
  scenerySource?: ImageSourcePropType,
): string {
  if (scenerySource) {
    const fromPack = pack.scenery.find((entry) => entry.source === scenerySource);
    if (fromPack) {
      return fromPack.sky;
    }
    const fromClassic = gameSceneryRotation.find((entry) => entry.source === scenerySource);
    if (fromClassic) {
      return fromClassic.sky;
    }
  }
  return pack.heroes[variant].sky;
}

export function sceneryRotationForTheme(themeId: ThemeId): GameSceneryEntry[] {
  const pack = getThemePack(themeId);
  return pack.scenery.length > 0 ? pack.scenery : gameSceneryRotation;
}
