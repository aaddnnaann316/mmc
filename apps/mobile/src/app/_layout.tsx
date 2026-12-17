import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/auth/AuthProvider';
import { SubscriptionProvider } from '@/auth/SubscriptionProvider';
import { ToastProvider } from '@/components/ui';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <SubscriptionProvider>
            <ToastProvider>
              <StatusBar style="dark" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: '#FAFBF4' },
                  animation: 'slide_from_right',
                }}
              >
                <Stack.Screen name="index" options={{ animation: 'none' }} />
                <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
                <Stack.Screen name="(main)" options={{ animation: 'fade' }} />
                <Stack.Screen name="join-centre" />
                <Stack.Screen name="event/[id]" />
                <Stack.Screen name="checkout" options={{ animation: 'slide_from_bottom' }} />
                <Stack.Screen name="interests" />
                <Stack.Screen name="onboarding" />
                <Stack.Screen name="onboarding-status" />
              </Stack>
            </ToastProvider>
          </SubscriptionProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
