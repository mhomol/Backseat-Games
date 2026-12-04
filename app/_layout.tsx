import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  Fredoka_600SemiBold,
  Fredoka_700Bold,
  useFonts as useFredoka,
} from '@expo-google-fonts/fredoka';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  useFonts as useNunito,
} from '@expo-google-fonts/nunito';
import * as SplashScreen from 'expo-splash-screen';
import { ToastBanner } from '@/components/ToastBanner';
import { usePreferencesStore } from '@/store/preferencesStore';
import { usePurchaseStore } from '@/store/purchaseStore';
import { useSessionStore } from '@/store/sessionStore';
import { usePlateCollectionStore } from '@/store/plateCollectionStore';
import { useStatsStore } from '@/store/statsStore';
import { useThemePack } from '@/hooks/useResolvedTheme';
import { stackScreenOptionsForPack } from '@/theme/navigation';
import { onAppBecameActive, preloadSounds } from '@/services/feedback';

void SplashScreen.preventAutoHideAsync().catch(() => {
  // Splash may already be hidden in dev reloads.
});

export default function RootLayout() {
  const [fredokaLoaded, fredokaError] = useFredoka({
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  });
  const [nunitoLoaded, nunitoError] = useNunito({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  const initialize = useSessionStore((state) => state.initialize);
  const loadPreferences = usePreferencesStore((state) => state.loadPreferences);
  const loadStats = useStatsStore((state) => state.loadStats);
  const loadPlateCollection = usePlateCollectionStore((state) => state.loadCollection);
  const loadEntitlement = usePurchaseStore((state) => state.loadEntitlement);
  const toast = useSessionStore((state) => state.toast);
  const clearToast = useSessionStore((state) => state.clearToast);
  const themePack = useThemePack();
  const stackOptions = stackScreenOptionsForPack(themePack);

  const fontsReady = fredokaLoaded && nunitoLoaded;
  const fontError = fredokaError ?? nunitoError;

  useEffect(() => {
    void Promise.all([
      initialize(),
      loadPreferences(),
      loadStats(),
      loadPlateCollection(),
      loadEntitlement(),
    ]).catch((error: unknown) => {
      console.error('App initialize failed', error);
    });
  }, [initialize, loadPreferences, loadStats, loadPlateCollection, loadEntitlement]);

  useEffect(() => {
    if (fontsReady || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsReady, fontError]);

  useEffect(() => {
    void preloadSounds().catch(() => {
      // Audio is optional polish; first play() retries preload.
    });
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        onAppBecameActive();
      }
    });
    return () => subscription.remove();
  }, []);

  if (!fontsReady && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={[styles.root, { backgroundColor: themePack.sky }]}>
      <SafeAreaProvider>
        <View style={[styles.root, { backgroundColor: themePack.sky }]}>
          <StatusBar style={themePack.id === 'christmas' ? 'light' : 'dark'} />
          <Stack screenOptions={stackOptions}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="store" options={{ title: 'Store' }} />
            <Stack.Screen name="play" options={{ title: 'Play' }} />
            <Stack.Screen name="puzzles/index" options={{ title: 'Puzzles' }} />
            <Stack.Screen
              name="puzzles/fix-the-mural"
              options={{ title: 'Fix the Mural', gestureEnabled: false }}
            />
            <Stack.Screen
              name="puzzles/piece-the-usa"
              options={{ title: 'Piece the USA', gestureEnabled: false }}
            />
            <Stack.Screen name="puzzles/guess-the-state" options={{ title: 'Guess the State' }} />
            <Stack.Screen name="trivia/index" options={{ title: 'Trivia' }} />
            <Stack.Screen name="trivia/guess-the-state" options={{ title: 'Guess the State' }} />
            <Stack.Screen name="trivia/state-capitals" options={{ title: 'State Capitals' }} />
            <Stack.Screen name="host/setup" options={{ title: '' }} />
            <Stack.Screen name="join/index" options={{ title: '' }} />
            <Stack.Screen name="lobby/[sessionId]" options={{ title: '' }} />
            <Stack.Screen name="game" options={{ headerShown: false, gestureEnabled: false }} />
            <Stack.Screen name="settings" options={{ headerShown: false }} />
          </Stack>
          <ToastBanner message={toast} onDismiss={clearToast} />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
