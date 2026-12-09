import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import { colors, space } from '@/design/tokens';
import { Button, GoldRule, Screen, Text } from '@/components/ui';

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const head = local.slice(0, 1);
  return `${head}${'•'.repeat(Math.max(3, Math.min(6, local.length - 1)))}@${domain}`;
}

const RESEND_SECONDS = 30;

export default function CheckInbox() {
  const { pendingEmail, confirmLink, resendLink, busy } = useAuth();
  const [remaining, setRemaining] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const resend = async () => {
    await resendLink();
    setRemaining(RESEND_SECONDS);
  };

  const openLink = async () => {
    await confirmLink();
    router.replace('/(auth)/confirmed');
  };

  return (
    <Screen scroll={false}>
      <View style={styles.top}>
        <Text variant="label">One last step</Text>
        <Text variant="display" style={styles.title}>
          Check your email
        </Text>
        <GoldRule width={64} style={styles.rule} />
        <Text variant="body" style={styles.body}>
          We sent a sign-in link to{' '}
          <Text variant="body" color={colors.ink}>
            {pendingEmail ? maskEmail(pendingEmail) : 'your inbox'}
          </Text>
          . Tapping it signs you in — there is no password.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button
          label="I have tapped the link"
          onPress={openLink}
          loading={busy}
          disabled={busy}
        />
        <Button
          label={remaining > 0 ? `Resend in 0:${String(remaining).padStart(2, '0')}` : 'Resend link'}
          variant="outline"
          onPress={resend}
          disabled={remaining > 0 || busy}
        />
        <Button
          label="Use a different email"
          variant="ghost"
          onPress={() => router.replace('/(auth)/sign-in')}
          disabled={busy}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: space.xxl },
  title: { marginTop: space.lg, fontSize: 30, lineHeight: 34 },
  rule: { marginTop: space.lg },
  body: { marginTop: space.lg, maxWidth: 320 },
  actions: { gap: space.md },
});
