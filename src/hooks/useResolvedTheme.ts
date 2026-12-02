import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { getThemePack, type ThemePack } from '@/data/themes';
import { usePreferencesStore } from '@/store/preferencesStore';
import { usePurchaseStore } from '@/store/purchaseStore';
import { useSessionStore } from '@/store/sessionStore';
import { colors } from '@/theme';
import type { ThemeId } from '@/types/theme';
import { isThemeId, isThemeSeason } from '@/types/theme';
import { resolveThemePack } from '@/utils/resolveThemePack';
import { skyLuminance } from '@/utils/skyChrome';
import { seasonFromDate } from '@/utils/themeSeason';
import { resolveSelectableTheme } from '@/utils/themeEntitlement';

/** Re-read the device date when returning to the foreground (season rollover). */
function useDeviceNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setNow(Date.now());
      }
    });
    return () => subscription.remove();
  }, []);
  return now;
}

/** Session look while in a trip; otherwise the owned Settings selection. */
export function useResolvedThemeId(): ThemeId {
  const sessionTheme = useSessionStore((state) => state.session?.themeId);
  const selected = usePreferencesStore((state) => state.preferences.selectedThemeId);
  const ownedThemeIds = usePurchaseStore((state) => state.ownedThemeIds);

  if (isThemeId(sessionTheme)) {
    return sessionTheme;
  }
  return resolveSelectableTheme(selected, ownedThemeIds);
}

/** Phone-local season, refreshed when the app comes to the foreground. */
export function useDeviceThemeSeason(): ReturnType<typeof seasonFromDate> {
  return seasonFromDate(new Date(useDeviceNow()));
}

/** Host-stamped season in a trip; otherwise the phone's local date. */
export function useResolvedThemeSeason(): ReturnType<typeof seasonFromDate> {
  const sessionSeason = useSessionStore((state) => state.session?.themeSeason);
  const inSession = useSessionStore((state) => Boolean(state.session));
  const deviceSeason = useDeviceThemeSeason();
  if (inSession && isThemeSeason(sessionSeason)) {
    return sessionSeason;
  }
  return deviceSeason;
}

export function useThemePack(): ThemePack {
  return resolveThemePack(
    getThemePack(useResolvedThemeId()),
    useResolvedThemeSeason(),
    getThemePack('classic'),
  );
}

/** Copy that sits on hero sky (not inside a cream card). Dark skies need cream ink. */
export function useOnSkyColors(): { text: string; muted: string; link: string } {
  const pack = useThemePack();
  if (skyLuminance(pack.sky) < 0.45) {
    return {
      text: colors.cream,
      muted: 'rgba(255, 248, 238, 0.78)',
      link: '#A8D8FF',
    };
  }
  return {
    text: colors.roadGray,
    muted: colors.roadGrayLight,
    link: colors.skyBlueDark,
  };
}
