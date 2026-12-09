import { Redirect, Tabs } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import { colors, fonts } from '@/design/tokens';

export default function MainLayout() {
  const { status } = useAuth();

  if (status === 'signedOut') return <Redirect href="/(auth)/welcome" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: '#99A48D',
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 68,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.serif,
          fontSize: 10.5,
          letterSpacing: 0.9,
          textTransform: 'uppercase',
        },
        tabBarIcon: () => null,
        tabBarIconStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="marriage" options={{ title: 'Marriage' }} />
      <Tabs.Screen name="events" options={{ title: 'Events' }} />
    </Tabs>
  );
}
