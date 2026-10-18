import '../global.css';

import { WebHeader } from '@/components/WebHeader';
import { useStackOptions } from '@/lib/navigation';
import { persistOptions, queryPersister } from '@/lib/query-persister';
import { FavoritesProvider } from '@/lib/stores/favorites';
import { LanguageProvider } from '@/lib/stores/language';
import { ThemeProvider, useTheme } from '@/lib/stores/theme';
import {
  Fraunces_400Regular,
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
  useFonts,
} from '@expo-google-fonts/fraunces';
import { PortalHost } from '@rn-primitives/portal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const isWeb = Platform.OS === 'web';

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: (failureCount, error: any) => {
        // Don't retry client errors
        if (error?.status >= 400 && error?.status < 500) return false;
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});

const detailScreens = [
  'courses/[id]',
  'majors/[slug]',
  'teachers/[slug]',
] as const;

const legalScreens = [
  { name: 'terms', title: 'Käyttöehdot' },
  { name: 'license', title: 'Lisenssi' },
  { name: 'copyright', title: 'Tekijänoikeudet' },
  { name: 'open-source', title: 'Avoin lähdekoodi' },
] as const;

function AppNavigator() {
  const { isDark } = useTheme();
  const stackOptions = useStackOptions();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {isWeb && <WebHeader />}
      <Stack screenOptions={{ ...stackOptions, headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        {detailScreens.map((name) => (
          <Stack.Screen key={name} name={name} options={{ headerShown: !isWeb }} />
        ))}
        <Stack.Screen name="courses/index" />
        <Stack.Screen name="majors/index" />
        <Stack.Screen name="teachers/index" />
        {legalScreens.map(({ name, title }) => (
          <Stack.Screen key={name} name={name} options={{ headerShown: !isWeb, title }} />
        ))}
      </Stack>
      <PortalHost />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Fraunces_600SemiBold,
  });
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Native waits for fonts behind the splash screen; web renders immediately
  // and swaps the font in when it arrives.
  if (!ready && !isWeb) return null;

  const tree = (
    <ThemeProvider>
      <LanguageProvider>
        <FavoritesProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
              <AppNavigator />
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </FavoritesProvider>
      </LanguageProvider>
    </ThemeProvider>
  );

  if (isWeb && queryPersister) {
    return (
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{ ...persistOptions, persister: queryPersister }}
      >
        {tree}
      </PersistQueryClientProvider>
    );
  }

  return <QueryClientProvider client={queryClient}>{tree}</QueryClientProvider>;
}
