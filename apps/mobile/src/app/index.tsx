import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import { colors } from '@/design/tokens';
import { Text } from '@/components/ui';

/**
 * Single gate. Every entry into the app passes through here, so the routing
 * rules live in exactly one place.
 */
export default function Index() {
  const { status, viewer } = useAuth();

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <Text variant="label">MMC</Text>
        <ActivityIndicator color={colors.primary} style={styles.spinner} />
      </View>
    );
  }

  if (status === 'signedOut') return <Redirect href="/(auth)/welcome" />;

  if (status === 'awaitingLink') return <Redirect href="/(auth)/check-inbox" />;

  if (!viewer?.centreId) return <Redirect href="/join-centre" />;

  return <Redirect href="/(main)/home" />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spinner: { marginTop: 12 },
});
