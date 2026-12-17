import { useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSubscription } from '@/auth/SubscriptionProvider';
import { listSubscriptionPlans } from '@/data';
import type { SubscriptionPlan } from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import { Button, Card, Input, Screen, Text } from '@/components/ui';
import { SectionHead } from '@/components/app/SectionHead';

type Method = 'card' | 'apple' | 'google' | 'link';
type Phase = 'form' | 'processing' | 'success';

const METHODS: { id: Method; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'card', label: 'Card', icon: 'card-outline' },
  { id: 'apple', label: 'Apple Pay', icon: 'logo-apple' },
  { id: 'google', label: 'Google Pay', icon: 'logo-google' },
  { id: 'link', label: 'Link', icon: 'link-outline' },
];

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Mock hosted checkout. Deliberately styled like a Stripe page, not like the rest
 * of the app — it is a prop for the demo, not a shipping payment flow.
 * No real payment: "Demo — no charge is taken."
 */
export default function Checkout() {
  const { planId } = useLocalSearchParams<{ planId?: string }>();
  const { subscribe } = useSubscription();

  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [method, setMethod] = useState<Method>('card');
  const [phase, setPhase] = useState<Phase>('form');

  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/34');
  const [cvc, setCvc] = useState('123');
  const [name, setName] = useState('Adam');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const plans = await listSubscriptionPlans();
      if (cancelled) return;
      setPlan(plans.find((item) => item.id === planId) ?? plans[1] ?? null);
      setLoadingPlan(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [planId]);

  const pay = async () => {
    if (!plan || phase !== 'form') return;
    setPhase('processing');
    await sleep(1500);
    await subscribe(plan);
    setPhase('success');
    await sleep(900);
    router.replace('/(main)/marriage');
  };

  if (phase === 'success') {
    return (
      <Screen scroll={false} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.centered}>
          <View style={styles.successMark}>
            <Ionicons name="checkmark" size={26} color={colors.onPrimary} />
          </View>
          <Text variant="display" style={styles.successTitle}>
            Payment successful
          </Text>
          <Text variant="meta" style={styles.successSub}>
            Opening Marriage…
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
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

      <Text variant="label">Secure checkout</Text>
      <Text variant="display" style={styles.title}>
        MMC Marriage
      </Text>

      {loadingPlan || !plan ? (
        <Text variant="meta" style={styles.loading}>
          Loading order…
        </Text>
      ) : (
        <>
          <Card goldEdge style={styles.summary}>
            <View style={styles.summaryRow}>
              <View>
                <Text variant="title" style={styles.summaryTitle}>
                  {plan.days} days
                </Text>
                <Text variant="meta">One-time payment · no auto-renewal</Text>
              </View>
              <Text variant="title" style={styles.price}>
                {plan.priceLabel}
              </Text>
            </View>
          </Card>

          <SectionHead title="Pay with" />

          <View style={styles.methodGrid}>
            {METHODS.map((item) => {
              const active = method === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setMethod(item.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Pay with ${item.label}`}
                  style={({ pressed }) => [
                    styles.method,
                    active && styles.methodActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={item.icon}
                    size={17}
                    color={active ? colors.goldText : colors.muted}
                  />
                  <Text variant="meta" color={active ? colors.goldText : colors.ink}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {method === 'card' ? (
            <View style={styles.cardFields}>
              <Input
                label="Card number"
                value={cardNumber}
                onChangeText={setCardNumber}
                keyboardType="number-pad"
              />
              <View style={styles.cardRow}>
                <Input
                  label="Expiry"
                  value={expiry}
                  onChangeText={setExpiry}
                  keyboardType="numbers-and-punctuation"
                  style={styles.cardRowItem}
                />
                <Input
                  label="CVC"
                  value={cvc}
                  onChangeText={setCvc}
                  keyboardType="number-pad"
                  style={styles.cardRowItem}
                />
              </View>
              <Input label="Name on card" value={name} onChangeText={setName} autoCapitalize="words" />
            </View>
          ) : (
            <Text variant="meta" style={styles.walletNote}>
              You would confirm with {METHODS.find((item) => item.id === method)?.label} next.
            </Text>
          )}

          <View style={styles.demoNote}>
            <Ionicons name="information-circle-outline" size={13} color={colors.muted} />
            <Text variant="meta" style={styles.demoNoteText}>
              Demo — no charge is taken. Nothing is sent anywhere.
            </Text>
          </View>

          <Button
            label={phase === 'processing' ? 'Processing…' : `Pay ${plan.priceLabel}`}
            onPress={pay}
            loading={phase === 'processing'}
            disabled={phase === 'processing'}
            style={styles.payButton}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingTop: space.sm },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  title: { marginTop: space.xs, fontSize: 26, lineHeight: 30 },
  loading: { marginTop: space.xl },
  summary: { marginTop: space.lg },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  summaryTitle: { fontSize: 16, marginBottom: 3 },
  price: { fontSize: 20 },
  methodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  method: {
    width: '48%',
    flexGrow: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: space.sm,
  },
  methodActive: { borderColor: colors.goldMid, backgroundColor: colors.goldWash },
  pressed: { opacity: 0.7 },
  cardFields: { marginTop: space.lg, gap: space.md },
  cardRow: { flexDirection: 'row', gap: space.md },
  cardRowItem: { flex: 1 },
  walletNote: { marginTop: space.lg },
  demoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: space.lg,
    paddingHorizontal: space.sm,
  },
  demoNoteText: { flex: 1 },
  payButton: { marginTop: space.lg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  successMark: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: { marginTop: space.lg, fontSize: 24 },
  successSub: { marginTop: space.sm },
});
