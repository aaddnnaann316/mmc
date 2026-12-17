import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import {
  listCentres,
  resolveCentreCode,
  searchCentres,
  submitUnlistedCentre,
} from '@/data';
import type { Centre } from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import {
  Button,
  EmptyState,
  GoldRule,
  Input,
  Screen,
  Sheet,
  SkeletonList,
  Text,
  useToast,
} from '@/components/ui';

type SheetKind = 'none' | 'code' | 'unlisted';

export default function JoinCentre() {
  const { requestCentreJoin, busy, viewer } = useAuth();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [centres, setCentres] = useState<Centre[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [sheet, setSheet] = useState<SheetKind>('none');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeBusy, setCodeBusy] = useState(false);

  const [unlistedName, setUnlistedName] = useState('');
  const [unlistedCity, setUnlistedCity] = useState('');

  const load = useCallback(async (search: string) => {
    setLoading(true);
    const result = search.trim() ? await searchCentres(search) : await listCentres();
    setCentres(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load('');
  }, [load]);

  useEffect(() => {
    const timer = setTimeout(() => void load(query), 280);
    return () => clearTimeout(timer);
  }, [query, load]);

  const join = async () => {
    if (!selectedId) return;
    await requestCentreJoin(selectedId);
    router.replace('/(main)/home');
  };

  const submitCode = async () => {
    if (!code.trim()) {
      setCodeError('Enter the code from your mosque.');
      return;
    }
    setCodeBusy(true);
    const centre = await resolveCentreCode(code);
    setCodeBusy(false);

    if (!centre) {
      setCodeError('We could not find a mosque with that code.');
      return;
    }

    setCodeError(null);
    setCode('');
    setSheet('none');
    setSelectedId(centre.id);
    setCentres((current) =>
      current.some((item) => item.id === centre.id) ? current : [centre, ...current],
    );
    toast.show(`Found ${centre.name}`);
  };

  const submitUnlisted = async () => {
    if (!unlistedName.trim() || !unlistedCity.trim()) {
      toast.show('Add the mosque name and city.');
      return;
    }
    await submitUnlistedCentre({
      name: unlistedName.trim(),
      city: unlistedCity.trim(),
      email: viewer?.email ?? '',
    });
    setUnlistedName('');
    setUnlistedCity('');
    setSheet('none');
    toast.show('Thanks — we will reach out to them.');
  };

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          <Button
            label="Request to join"
            onPress={join}
            disabled={!selectedId || busy}
            loading={busy}
          />
        </View>
      }
    >
      <View style={styles.head}>
        <Text variant="label">Almost there</Text>
        <Text variant="display" style={styles.title}>
          Which mosque are{'\n'}you part of?
        </Text>
        <GoldRule width={64} style={styles.rule} />
        <Text variant="meta" style={styles.sub}>
          A mosque admin approves every request. This is what keeps the community
          verified.
        </Text>
      </View>

      <Input
        label="Search"
        placeholder="Mosque name or city"
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        returnKeyType="search"
        style={styles.search}
      />

      <View style={styles.sectionHead}>
        <Text variant="label">{query.trim() ? 'Results' : 'Near you'}</Text>
        <GoldRule width={40} />
      </View>

      {loading ? (
        <SkeletonList rows={3} />
      ) : centres.length === 0 ? (
        <EmptyState
          title="No match"
          body={`Nothing found for “${query.trim()}”. Try a city, or enter a mosque code.`}
          actionLabel="Enter a code"
          onAction={() => setSheet('code')}
        />
      ) : (
        <View style={styles.list}>
          {centres.map((centre) => {
            const selected = centre.id === selectedId;
            return (
              <Pressable
                key={centre.id}
                onPress={() => setSelectedId(centre.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${centre.name}, ${centre.city}, ${centre.distanceMiles} miles away`}
                style={[styles.option, selected && styles.optionSelected]}
              >
                <View style={styles.optionHead}>
                  <Text variant="title" style={styles.optionTitle} numberOfLines={2}>
                    {centre.name}
                  </Text>
                  <View style={[styles.radio, selected && styles.radioOn]} />
                </View>
                <Text variant="meta">
                  {centre.city} · {centre.memberCount} members ·{' '}
                  {centre.distanceMiles.toFixed(1)} mi
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={styles.alternatives}>
        <Button
          label="Enter a mosque code"
          variant="outline"
          onPress={() => setSheet('code')}
        />
        <Pressable
          onPress={() => setSheet('unlisted')}
          accessibilityRole="button"
          accessibilityLabel="My mosque is not listed"
          style={styles.linkRow}
        >
          <Text variant="meta" color={colors.goldText}>
            My mosque is not listed
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/onboarding' as unknown as Href)}
          accessibilityRole="button"
          accessibilityLabel="List your mosque or business"
          style={styles.linkRow}
        >
          <Text variant="meta" color={colors.goldText}>
            List your mosque or business
          </Text>
        </Pressable>
      </View>

      <Sheet
        visible={sheet === 'code'}
        onClose={() => {
          setSheet('none');
          setCodeError(null);
        }}
        title="Enter a mosque code"
        subtitle="Codes are printed at the mosque, usually next to the door."
      >
        <Input
          label="Mosque code"
          placeholder="e.g. RVR001"
          value={code}
          onChangeText={(value) => {
            setCode(value);
            if (codeError) setCodeError(null);
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          error={codeError}
          hint="Demo codes: RVR001 or FRV002"
        />
        <Button
          label="Find mosque"
          onPress={submitCode}
          loading={codeBusy}
          disabled={codeBusy}
          style={styles.sheetButton}
        />
      </Sheet>

      <Sheet
        visible={sheet === 'unlisted'}
        onClose={() => setSheet('none')}
        title="Tell us about your mosque"
        subtitle="We will approach them. Nothing is shared with members."
      >
        <View style={styles.sheetForm}>
          <Input
            label="Mosque name"
            placeholder="e.g. Hilltop Mosque"
            value={unlistedName}
            onChangeText={setUnlistedName}
          />
          <Input
            label="City"
            placeholder="e.g. Paterson"
            value={unlistedCity}
            onChangeText={setUnlistedCity}
          />
          <Button label="Send request" onPress={submitUnlisted} />
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: space.lg },
  title: { marginTop: space.md, fontSize: 28, lineHeight: 33 },
  rule: { marginTop: space.lg },
  sub: { marginTop: space.md, maxWidth: 320 },
  search: { marginTop: space.xl },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.xl,
    marginBottom: space.md,
  },
  list: { gap: space.md },
  option: {
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
  },
  optionSelected: { borderColor: colors.goldMid },
  optionHead: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  optionTitle: { flex: 1, fontSize: 15.5 },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 2,
  },
  radioOn: { borderColor: colors.goldMid, backgroundColor: colors.goldWash },
  alternatives: { marginTop: space.xl, gap: space.md },
  linkRow: { alignItems: 'center', paddingVertical: space.sm },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.lg,
    borderTopWidth: hairline,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  sheetButton: { marginTop: space.lg },
  sheetForm: { gap: space.lg },
});
