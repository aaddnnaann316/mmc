import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthProvider';
import { colors, hairline } from '@/design/tokens';
import { EventsIcon, HomeIcon, RingsIcon } from '@/components/app/TabIcons';

const BAR_HEIGHT = 56;

export default function MainLayout() {
  const { status } = useAuth();
  const insets = useSafeAreaInsets();

  if (status === 'signedOut') return <Redirect href="/(auth)/welcome" />;

  // Android draws its own navigation bar over the app unless we add the inset
  // ourselves. iOS reports a home-indicator inset, so the same expression works
  // on both — the bug was hardcoding 68 and ignoring insets entirely.
  const bottomInset = Math.max(insets.bottom, 0);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#99A48D',
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: hairline,
          height: BAR_HEIGHT + bottomInset,
          paddingTop: 8,
          paddingBottom: bottomInset + 6,
        },
        tabBarItemStyle: {
          alignItems: 'center',
          justifyContent: 'center',
        },
        tabBarIconStyle: {
          flex: 1,
          width: '100%',
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home',
          tabBarIcon: ({ focused, color }) => (
            <HomeIcon focused={focused} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="marriage"
        options={{
          title: 'Marriage',
          tabBarAccessibilityLabel: 'Marriage',
          tabBarIcon: ({ focused, color }) => (
            <RingsIcon focused={focused} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="events"
        options={{
          title: 'Events',
          tabBarAccessibilityLabel: 'Events',
          tabBarIcon: ({ focused, color }) => (
            <EventsIcon focused={focused} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
