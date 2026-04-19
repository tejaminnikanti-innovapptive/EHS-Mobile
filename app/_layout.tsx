import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { system } from '@/src/theme/colors';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: system.surface.secondary },
        }}
      />
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
