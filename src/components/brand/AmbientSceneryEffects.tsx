import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { GroundCritter, SkyBird, SkyFlyer } from '@/data/themeCritters';

export type { AmbientCritterSet, GroundCritter, SkyBird, SkyFlyer } from '@/data/themeCritters';
export { crittersForThemeId } from '@/data/themeCritters';

type CritterKind = SkyFlyer | SkyBird | GroundCritter;

type AmbientSceneryEffectsProps = {
  skyFlyer?: SkyFlyer;
  skyBird?: SkyBird;
  groundCritter?: GroundCritter;
};

const birdFrames = [
  require('../../../assets/branding/critters/bird-1.png'),
  require('../../../assets/branding/critters/bird-2.png'),
];
const planeBody = require('../../../assets/branding/critters/plane.png');
const planePropFrames = [
  require('../../../assets/branding/critters/plane-prop-1.png'),
  require('../../../assets/branding/critters/plane-prop-2.png'),
];
const gopherUp = require('../../../assets/branding/critters/gopher-up.png');
const gopherWink = require('../../../assets/branding/critters/gopher-wink.png');
const sleighSprite = require('../../../assets/branding/critters/sleigh.png');
const turkeyFrames = [
  require('../../../assets/branding/critters/turkey-1.png'),
  require('../../../assets/branding/critters/turkey-2.png'),
];
const doveFrames = [
  require('../../../assets/branding/critters/dove-1.png'),
  require('../../../assets/branding/critters/dove-2.png'),
];
const balloonSprite = require('../../../assets/branding/critters/balloon.png');
const foxUp = require('../../../assets/branding/critters/fox-up.png');
const foxWink = require('../../../assets/branding/critters/fox-wink.png');
const reindeerUp = require('../../../assets/branding/critters/reindeer-up.png');
const reindeerWink = require('../../../assets/branding/critters/reindeer-wink.png');
const witchFrames = [
  require('../../../assets/branding/critters/witch-1.png'),
  require('../../../assets/branding/critters/witch-2.png'),
];
const ravenFrames = [
  require('../../../assets/branding/critters/raven-1.png'),
  require('../../../assets/branding/critters/raven-2.png'),
];
const ghostUp = require('../../../assets/branding/critters/ghost-up.png');
const ghostWink = require('../../../assets/branding/critters/ghost-wink.png');
const robinFrames = [
  require('../../../assets/branding/critters/robin-1.png'),
  require('../../../assets/branding/critters/robin-2.png'),
];
const paperPlaneSprite = require('../../../assets/branding/critters/paper-plane.png');
const corgiUp = require('../../../assets/branding/critters/corgi-up.png');
const corgiWink = require('../../../assets/branding/critters/corgi-wink.png');

function randomGapMs(): number {
  return 12000 + Math.floor(Math.random() * 28000);
}

function pickCritter(
  skyFlyer: SkyFlyer,
  skyBird: SkyBird,
  groundCritter: GroundCritter,
): CritterKind {
  const critters: CritterKind[] = [skyFlyer, skyBird, groundCritter];
  return critters[Math.floor(Math.random() * critters.length)]!;
}

function isSkyFlyer(kind: CritterKind): kind is SkyFlyer {
  return (
    kind === 'plane' ||
    kind === 'sleigh' ||
    kind === 'balloon' ||
    kind === 'witch' ||
    kind === 'paperplane'
  );
}

function isSkyBird(kind: CritterKind): kind is SkyBird {
  return (
    kind === 'bird' || kind === 'turkey' || kind === 'dove' || kind === 'raven' || kind === 'robin'
  );
}

const PAPER_PLANE_SIZE = { width: 52, height: 33 } as const;
const PAPER_PLANE_NOSE_MAX_DEG = 15;
/** Keep the glide in the illustrated sky, well above the ~60.7% sign stack. */
const PAPER_SKY_MIN = 0.045;
const PAPER_SKY_MAX = 0.30;

type PaperFlight = {
  startX: number;
  endX: number;
  baseY: number;
  amp1: number;
  amp2: number;
  cycles1: number;
  cycles2: number;
  phase1: number;
  phase2: number;
  gustT: number;
  gustAmp: number;
  gustW: number;
};

const DEFAULT_PAPER_FLIGHT: PaperFlight = {
  startX: 400,
  endX: -80,
  baseY: 80,
  amp1: 16,
  amp2: 8,
  cycles1: 2.6,
  cycles2: 4.1,
  phase1: 0,
  phase2: 1,
  gustT: 0.5,
  gustAmp: 0,
  gustW: 0.1,
};

function paperPlanePose(t: number, p: PaperFlight): { x: number; y: number; rotate: number } {
  'worklet';
  const twoPi = Math.PI * 2;
  const wave =
    p.amp1 * Math.sin(twoPi * p.cycles1 * t + p.phase1) +
    p.amp2 * Math.sin(twoPi * p.cycles2 * t + p.phase2);
  const u = (t - p.gustT) / p.gustW;
  const gust = Math.abs(u) < 1 ? p.gustAmp * 0.5 * (1 + Math.cos(Math.PI * u)) : 0;
  const y = p.baseY + wave + gust;
  const dWave =
    p.amp1 * twoPi * p.cycles1 * Math.cos(twoPi * p.cycles1 * t + p.phase1) +
    p.amp2 * twoPi * p.cycles2 * Math.cos(twoPi * p.cycles2 * t + p.phase2);
  const dGust =
    Math.abs(u) < 1 ? p.gustAmp * 0.5 * (-Math.sin(Math.PI * u)) * (Math.PI / p.gustW) : 0;
  const dy = dWave + dGust;
  const dx = p.endX - p.startX;
  const deg = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI;
  const rotate = Math.max(-PAPER_PLANE_NOSE_MAX_DEG, Math.min(PAPER_PLANE_NOSE_MAX_DEG, deg));
  return { x: p.startX + dx * t, y, rotate };
}

function pickPaperFlight(width: number, height: number): PaperFlight {
  const startX = width + 72;
  const endX = -72;
  const minY = height * PAPER_SKY_MIN;
  const maxY = Math.max(minY + 24, height * PAPER_SKY_MAX - PAPER_PLANE_SIZE.height);
  let amp1 = height * (0.022 + Math.random() * 0.028);
  let amp2 = height * (0.01 + Math.random() * 0.018);
  let gustAmp = (Math.random() < 0.5 ? -1 : 1) * height * (0.035 + Math.random() * 0.04);
  const room = Math.max(16, maxY - minY);
  const pad = amp1 + amp2 + Math.abs(gustAmp);
  const maxPad = room * 0.42;
  if (pad > maxPad) {
    const scale = maxPad / pad;
    amp1 *= scale;
    amp2 *= scale;
    gustAmp *= scale;
  }
  const used = amp1 + amp2 + Math.abs(gustAmp);
  const lo = minY + used;
  const hi = Math.max(lo, maxY - used);
  const baseY = lo + Math.random() * (hi - lo);
  return {
    startX,
    endX,
    baseY,
    amp1,
    amp2,
    cycles1: 2.15 + Math.random() * 1.7,
    cycles2: 3.4 + Math.random() * 2.2,
    phase1: Math.random() * Math.PI * 2,
    phase2: Math.random() * Math.PI * 2,
    gustT: 0.3 + Math.random() * 0.4,
    gustAmp,
    gustW: 0.07 + Math.random() * 0.07,
  };
}

/**
 * Occasional ambient scenery critters. Non-interactive overlay.
 */
export function AmbientSceneryEffects({
  skyFlyer = 'plane',
  skyBird = 'bird',
  groundCritter = 'gopher',
}: AmbientSceneryEffectsProps) {
  const { width, height } = useWindowDimensions();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [active, setActive] = useState<CritterKind | null>(null);
  const [birdFrame, setBirdFrame] = useState(0);
  const [planeFrame, setPlaneFrame] = useState(0);
  const [gopherWinkOn, setGopherWinkOn] = useState(false);

  const translateX = useSharedValue(-120);
  const translateY = useSharedValue(80);
  const opacity = useSharedValue(0);
  const paperFlightOn = useSharedValue(0);
  const flightT = useSharedValue(0);
  const paperFlight = useSharedValue<PaperFlight>(DEFAULT_PAPER_FLIGHT);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) {
        setReduceMotion(enabled);
      }
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let flapId: ReturnType<typeof setInterval> | null = null;

    const clearFlap = () => {
      if (flapId) {
        clearInterval(flapId);
        flapId = null;
      }
    };

    const finish = () => {
      if (cancelled) {
        return;
      }
      clearFlap();
      paperFlightOn.value = 0;
      setActive(null);
      setGopherWinkOn(false);
      scheduleNext();
    };

    const runPaperPlane = () => {
      setActive('paperplane');
      paperFlightOn.value = 1;
      const flight = pickPaperFlight(width, height);
      paperFlight.value = flight;
      flightT.value = 0;
      opacity.value = 1;
      const duration = 9000 + Math.floor(Math.random() * 3000);
      flightT.value = withTiming(1, { duration, easing: Easing.linear }, (finished) => {
        if (finished) {
          runOnJS(finish)();
        }
      });
    };

    const runSkyFlyer = (kind: SkyFlyer) => {
      if (kind === 'paperplane') {
        runPaperPlane();
        return;
      }
      setActive(kind);
      paperFlightOn.value = 0;
      setPlaneFrame(0);
      const skyY = height * (0.06 + Math.random() * 0.2);
      translateX.value = width + 160;
      translateY.value = skyY;
      opacity.value = 1;
      if (kind === 'witch') {
        flapId = setInterval(() => {
          setPlaneFrame((frame) => (frame === 0 ? 1 : 0));
        }, 200);
      } else if (kind !== 'balloon') {
        flapId = setInterval(() => {
          setPlaneFrame((frame) => (frame === 0 ? 1 : 0));
        }, 90);
      }
      const durationBase = kind === 'balloon' ? 11000 : 8000;
      const duration = durationBase + Math.floor(Math.random() * 3000);
      translateX.value = withTiming(-180, {
        duration,
        easing: Easing.linear,
      }, (finished) => {
        if (finished) {
          runOnJS(finish)();
        }
      });
      translateY.value = withTiming(skyY + (Math.random() - 0.5) * height * 0.08, {
        duration,
        easing: Easing.inOut(Easing.sin),
      });
    };

    const runFlapper = (kind: SkyBird) => {
      setActive(kind);
      paperFlightOn.value = 0;
      setBirdFrame(0);
      const skyY = height * (0.1 + Math.random() * 0.22);
      const startX = kind === 'turkey' ? -120 : -100;
      const endX = width + (kind === 'turkey' ? 120 : 100);
      const duration = (kind === 'turkey' ? 7500 : 6000) + Math.floor(Math.random() * 2500);
      translateX.value = startX;
      translateY.value = skyY;
      opacity.value = 1;
      flapId = setInterval(() => {
        setBirdFrame((frame) => (frame === 0 ? 1 : 0));
      }, kind === 'turkey' ? 220 : 180);
      translateX.value = withTiming(endX, {
        duration,
        easing: Easing.linear,
      }, (finished) => {
        if (finished) {
          runOnJS(finish)();
        }
      });
      translateY.value = withTiming(skyY + (Math.random() - 0.5) * height * 0.1, {
        duration: duration + 500,
        easing: Easing.inOut(Easing.sin),
      });
    };

    const runPeek = (kind: GroundCritter) => {
      setActive(kind);
      paperFlightOn.value = 0;
      setGopherWinkOn(false);
      translateX.value = width * 0.2 + Math.random() * width * 0.5;
      const hiddenY = 98;
      const peekedY = 8;
      translateY.value = hiddenY;
      opacity.value = 1;
      translateY.value = withSequence(
        withTiming(peekedY, { duration: 600, easing: Easing.out(Easing.cubic) }),
        withDelay(1600, withTiming(hiddenY, { duration: 500, easing: Easing.in(Easing.cubic) })),
      );
      setTimeout(() => {
        if (!cancelled) {
          setGopherWinkOn(true);
        }
      }, 900);
      setTimeout(() => {
        if (!cancelled) {
          setGopherWinkOn(false);
        }
      }, 1400);
      setTimeout(() => {
        if (!cancelled) {
          finish();
        }
      }, 2800);
    };

    const playOne = () => {
      if (cancelled) {
        return;
      }
      const kind = pickCritter(skyFlyer, skyBird, groundCritter);
      if (isSkyFlyer(kind)) {
        runSkyFlyer(kind);
      } else if (isSkyBird(kind)) {
        runFlapper(kind);
      } else {
        runPeek(kind);
      }
    };

    const scheduleNext = () => {
      timeoutId = setTimeout(playOne, randomGapMs());
    };

    timeoutId = setTimeout(playOne, 4000 + Math.floor(Math.random() * 4000));

    return () => {
      cancelled = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      clearFlap();
    };
  }, [
    reduceMotion,
    width,
    height,
    skyFlyer,
    skyBird,
    groundCritter,
    translateX,
    translateY,
    opacity,
    paperFlightOn,
    flightT,
    paperFlight,
  ]);

  const animatedStyle = useAnimatedStyle(() => {
    if (paperFlightOn.value) {
      const pose = paperPlanePose(flightT.value, paperFlight.value);
      return {
        transform: [
          { translateX: pose.x },
          { translateY: pose.y },
          { rotate: `${pose.rotate}deg` },
        ],
        opacity: opacity.value,
      };
    }
    return {
      transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  if (reduceMotion || !active) {
    return null;
  }

  const positionStyle =
    active === 'gopher' ||
    active === 'fox' ||
    active === 'reindeer' ||
    active === 'ghost' ||
    active === 'corgi'
      ? styles.gopherAnchor
      : styles.skyAnchor;

  let critter = null;
  if (active === 'plane') {
    critter = (
      <View style={styles.plane}>
        <Image source={planeBody} style={styles.planeBody} resizeMode="contain" />
        <Image
          source={planePropFrames[planeFrame]}
          style={styles.planeProp}
          resizeMode="contain"
        />
      </View>
    );
  } else if (active === 'sleigh') {
    critter = (
      <View style={styles.sleigh}>
        <Image source={sleighSprite} style={styles.sleighBody} resizeMode="contain" />
        <Image
          source={planePropFrames[planeFrame]}
          style={styles.sleighProp}
          resizeMode="contain"
        />
      </View>
    );
  } else if (active === 'balloon') {
    critter = (
      <Image source={balloonSprite} style={styles.balloon} resizeMode="contain" />
    );
  } else if (active === 'paperplane') {
    critter = (
      <Image source={paperPlaneSprite} style={styles.paperPlane} resizeMode="contain" />
    );
  } else if (active === 'witch') {
    critter = (
      <Image source={witchFrames[planeFrame]} style={styles.witch} resizeMode="contain" />
    );
  } else if (active === 'bird') {
    critter = (
      <Image source={birdFrames[birdFrame]} style={styles.bird} resizeMode="contain" />
    );
  } else if (active === 'turkey') {
    critter = (
      <Image source={turkeyFrames[birdFrame]} style={styles.turkey} resizeMode="contain" />
    );
  } else if (active === 'dove') {
    critter = (
      <Image source={doveFrames[birdFrame]} style={styles.dove} resizeMode="contain" />
    );
  } else if (active === 'raven') {
    critter = (
      <Image source={ravenFrames[birdFrame]} style={styles.dove} resizeMode="contain" />
    );
  } else if (active === 'robin') {
    critter = (
      <Image source={robinFrames[birdFrame]} style={styles.dove} resizeMode="contain" />
    );
  } else if (active === 'fox') {
    critter = (
      <Image
        source={gopherWinkOn ? foxWink : foxUp}
        style={styles.gopher}
        resizeMode="contain"
      />
    );
  } else if (active === 'reindeer') {
    critter = (
      <Image
        source={gopherWinkOn ? reindeerWink : reindeerUp}
        style={styles.gopher}
        resizeMode="contain"
      />
    );
  } else if (active === 'ghost') {
    critter = (
      <Image
        source={gopherWinkOn ? ghostWink : ghostUp}
        style={styles.gopher}
        resizeMode="contain"
      />
    );
  } else if (active === 'corgi') {
    critter = (
      <Image
        source={gopherWinkOn ? corgiWink : corgiUp}
        style={styles.gopher}
        resizeMode="contain"
      />
    );
  } else {
    critter = (
      <Image
        source={gopherWinkOn ? gopherWink : gopherUp}
        style={styles.gopher}
        resizeMode="contain"
      />
    );
  }

  return (
    <View style={styles.root} pointerEvents="none">
      <Animated.View style={[positionStyle, animatedStyle]}>
        {critter}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
  },
  skyAnchor: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  gopherAnchor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  plane: {
    width: 88,
    height: 56,
  },
  planeBody: {
    width: 88,
    height: 56,
  },
  paperPlane: {
    width: PAPER_PLANE_SIZE.width,
    height: PAPER_PLANE_SIZE.height,
  },
  planeProp: {
    position: 'absolute',
    left: -4,
    top: 18,
    width: 28,
    height: 28,
  },
  sleigh: {
    width: 128,
    height: 72,
  },
  sleighBody: {
    width: 128,
    height: 72,
  },
  sleighProp: {
    position: 'absolute',
    left: 2,
    top: 24,
    width: 38,
    height: 38,
  },
  balloon: {
    width: 72,
    height: 102,
  },
  witch: {
    width: 112,
    height: 64,
  },
  bird: {
    width: 56,
    height: 56,
  },
  turkey: {
    width: 72,
    height: 72,
  },
  dove: {
    width: 64,
    height: 64,
  },
  gopher: {
    width: 72,
    height: 72,
  },
});
