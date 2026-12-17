import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { getOnboardingOptions, submitOnboarding } from '@/data';
import type { OnboardingType } from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import {
  Button,
  GoldRule,
  Input,
  Screen,
  Select,
  Text,
  useToast,
} from '@/components/ui';

export default function Onboarding() {
  const toast = useToast();
  const { subcategories, roles, zipCities } = getOnboardingOptions();

  const [entityType, setEntityType] = useState<OnboardingType>('mosque');
  const [name, setName] = useState('');
  const [subcategory, setSubcategory] = useState<string | null>(null);
  const [zip, setZip] = useState('');
  const [contactName, setContactName] = useState('');
  const [role, setRole] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const city = zipCities[zip.trim()] ?? '';
  const options = subcategories[entityType];

  const switchType = (next: OnboardingType) => {
    if (next === entityType) return;
    setEntityType(next);
    setSubcategory(null);
    setRole(null);
    setError(null);
  };

  const submit = async () => {
    if (!name.trim() || !subcategory || !zip.trim() || !contactName.trim() || !role || !email.trim()) {
      setError('Fill in the required fields.');
      return;
    }
    setError(null);
    setBusy(true);
    const submission = await submitOnboarding({
      type: entityType,
      name: name.trim(),
      subcategory,
      zip: zip.trim(),
      city: city || 'City',
      contactName: contactName.trim(),
      role,
      email: email.trim(),
      website: website.trim() || undefined,
    });
    setBusy(false);
    toast.show('Submission received.');
    router.replace({
      pathname: '/onboarding-status',
      params: { id: submission.id },
    } as unknown as Href);
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={12}
          style={styles.backRow}
        >
          <Ionicons name="chevron-back" size={16} color={colors.goldText} />
          <Text variant="meta" color={colors.goldText}>
            Back
          </Text>
        </Pressable>
      </View>

      <Text variant="label">Get listed</Text>
      <Text variant="display" style={styles.title}>
        List your mosque{'\n'}or business
      </Text>
      <GoldRule width={64} style={styles.rule} />
      <Text variant="meta" style={styles.sub}>
        One short form. We review every submission before it goes live.
      </Text>

      <View style={styles.typeRow}>
        {(['mosque', 'vendor'] as OnboardingType[]).map((item) => {
          const active = entityType === item;
          return (
            <Pressable
              key={item}
              onPress={() => switchType(item)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item === 'mosque' ? 'Mosque or centre' : 'Vendor or business'}
              style={[styles.typeOption, active && styles.typeOptionActive]}
            >
              <Text variant="title" style={styles.typeTitle}>
                {item === 'mosque' ? 'Mosque' : 'Vendor'}
              </Text>
              <Text variant="meta">
                {item === 'mosque' ? 'Mosque or centre' : 'Business or service'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.form}>
        <Input
          label="Name"
          placeholder={entityType === 'mosque' ? 'e.g. Riverside Mosque' : 'e.g. Spice Route Catering'}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        <Select
          label="Type"
          value={subcategory}
          options={options}
          onChange={setSubcategory}
          placeholder="Choose a category"
        />

        <Input
          label="ZIP code"
          placeholder="e.g. 07302"
          value={zip}
          onChangeText={setZip}
          keyboardType="number-pad"
          maxLength={5}
          hint={city ? `City: ${city}` : 'We use this to find your city.'}
        />

        <Input
          label="Contact name"
          placeholder="Who should we speak to?"
          value={contactName}
          onChangeText={setContactName}
          autoCapitalize="words"
        />

        <Select
          label="Role"
          value={role}
          options={roles[entityType]}
          onChange={setRole}
          placeholder="Choose a role"
        />

        <Input
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Website (optional)"
          placeholder="https://…"
          value={website}
          onChangeText={setWebsite}
          autoCapitalize="none"
        />
      </View>

      {error ? (
        <Text variant="meta" color={colors.danger} style={styles.error}>
          {error}
        </Text>
      ) : null}

      <Button
        label={busy ? 'Submitting…' : 'Submit for review'}
        onPress={submit}
        loading={busy}
        disabled={busy}
        style={styles.submit}
      />
      <Text variant="meta" style={styles.footnote}>
        This is a demo — nothing is sent anywhere.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingTop: space.sm },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  title: { marginTop: space.sm, fontSize: 27, lineHeight: 32 },
  rule: { marginTop: space.md },
  sub: { marginTop: space.md, marginBottom: space.lg },
  typeRow: { flexDirection: 'row', gap: space.sm },
  typeOption: {
    flex: 1,
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.md,
    gap: 2,
  },
  typeOptionActive: { borderColor: colors.goldMid, backgroundColor: colors.goldWash },
  typeTitle: { fontSize: 15 },
  form: { marginTop: space.xl, gap: space.lg },
  error: { marginTop: space.md },
  submit: { marginTop: space.xl },
  footnote: { marginTop: space.md, textAlign: 'center', fontStyle: 'italic' },
});
