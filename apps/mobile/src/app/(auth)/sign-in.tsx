import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { EMAIL_PATTERN, useAuth } from '@/auth/AuthProvider';
import { colors, space } from '@/design/tokens';
import { Button, GoldRule, Input, Screen, Text } from '@/components/ui';

/**
 * One screen for both login and signup — they are the same action.
 * Email only. There is no password field anywhere in this app.
 */
export default function SignIn() {
  const { signIn, busy } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Enter your email address.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('That email address does not look right.');
      return;
    }
    setError(null);
    await signIn(trimmed);
    router.replace('/(auth)/check-inbox');
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.wrap}
      >
        <View style={styles.top}>
          <Text variant="label">MMC</Text>
          <Text variant="display" style={styles.title}>
            Sign in
          </Text>
          <Text variant="meta" style={styles.sub}>
            New here? Same screen — entering your email creates your account.
          </Text>
          <GoldRule width={64} style={styles.rule} />
        </View>

        <View style={styles.form}>
          <Input
            label="Email address"
            placeholder="you@example.com"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              if (error) setError(null);
            }}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="go"
            onSubmitEditing={submit}
            editable={!busy}
            error={error}
            hint="We will email you a link. No password to remember."
          />
          <Button
            label="Continue"
            onPress={submit}
            loading={busy}
            disabled={busy}
            style={styles.button}
          />
        </View>

        <View style={styles.bottom}>
          <Text variant="meta" style={styles.legal}>
            By continuing you agree to our Terms and Privacy Policy.
          </Text>
          <Pressable
            onPress={() => router.push('/onboarding' as unknown as Href)}
            accessibilityRole="button"
            accessibilityLabel="List your mosque or business"
            hitSlop={8}
            style={styles.onboardLink}
          >
            <Text variant="meta" color={colors.goldText}>
              List your mosque or business
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'space-between' },
  top: { paddingTop: space.xxl },
  title: { marginTop: space.lg, fontSize: 30, lineHeight: 34 },
  sub: { marginTop: space.sm, maxWidth: 300 },
  rule: { marginTop: space.lg },
  form: { gap: space.lg },
  button: { marginTop: space.sm },
  legal: { textAlign: 'center', color: colors.muted },
  bottom: { gap: space.sm, paddingBottom: space.sm },
  onboardLink: { alignItems: 'center' },
});
