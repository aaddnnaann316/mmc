import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAuth } from '@/auth/AuthProvider';
import { expressInterest, listMembers, listSubscriptionPlans } from '@/data';
import type { Member, SubscriptionPlan } from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  GoldRule,
  Screen,
  Skeleton,
  Text,
  useToast,
} from '@/components/ui';
import { MemberRow } from '@/components/app/MemberRow';
import { SectionHead } from '@/components/app/SectionHead';

export default function Marriage() {
  const { viewer } = useAuth();
  const toast = useToast();

  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activated, setActivated] = useState(false);
  const [interest, setInterest] = useState<Record<string, boolean>>({});

  const centreId = viewer?.centreId ?? null;
  const verified = viewer?.tier === 'primary';

  const load = useCallback(async () => {
    if (!centreId) return;
    setLoading(true);
    const [planData, memberData] = await Promise.all([
      listSubscriptionPlans(),
      listMembers(centreId),
    ]);
    setPlans(planData);
    setMembers(memberData);
    setLoading(false);
  }, [centreId]);

  useEffect(() => {
    void load();
  }, [load]);

  const activate = () => {
    if (!selected) return;
    setActivated(true);
    toast.show('Demo: no payment is taken. Access unlocked.');
  };

  const onInterest = async (member: Member) => {
    await expressInterest(member.id);
    setInterest((current) => ({ ...current, [member.id]: true }));
    toast.show(`Interest sent. ${member.displayName} will be asked to accept.`);
  };

  if (loading) {
    return (
      <Screen>
        <Skeleton height={28} width={200} />
        <Skeleton height={120} radiusValue={15} style={{ marginTop: space.xl }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.head}>
        <Text variant="label">Serious introductions</Text>
        <Text variant="display" style={styles.title}>
          Marriage
        </Text>
        <GoldRule width={64} style={styles.rule} />
        <Text variant="body" style={styles.intro}>
          Verified members only, introduced by your centre. There is no swipe deck and
          no algorithm — a person at the centre decides who might suit you.
        </Text>
      </View>

      {!verified ? (
        <Card muted style={styles.lockedCard}>
          <Badge label="Locked" tone="muted" />
          <Text variant="title" style={styles.lockedTitle}>
            Verify with your centre first
          </Text>
          <Text variant="meta">
            Marriage access opens once your centre has vouched for you. That is what
            keeps this section to people the community actually knows.
          </Text>
        </Card>
      ) : activated ? (
        <>
          <SectionHead title="Recommended by your centre" />
          {members.length === 0 ? (
            <EmptyState
              title="No introductions yet"
              body="Your centre will suggest people once they know you better."
            />
          ) : (
            members.slice(0, 4).map((member) => (
              <View key={member.id} style={styles.recommendation}>
                <MemberRow
                  member={member}
                  matched={!!interest[member.id]}
                  onPress={() => void onInterest(member)}
                />
                <Text variant="meta" style={styles.note}>
                  “{member.curatorNote}”
                </Text>
              </View>
            ))
          )}
          <Text variant="meta" style={styles.footnote}>
            A note from the centre, not from us. Photos stay hidden until both of you
            agree.
          </Text>
        </>
      ) : (
        <>
          <SectionHead title="Choose access" />
          {plans.map((plan) => {
            const active = plan.id === selected;
            return (
              <Pressable
                key={plan.id}
                onPress={() => setSelected(plan.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${plan.days} days for ${plan.priceLabel}`}
                style={[styles.plan, active && styles.planActive]}
              >
                <View style={styles.planRow}>
                  <View>
                    <Text variant="title" style={styles.planDays}>
                      {plan.days} days
                    </Text>
                    {plan.note ? (
                      <Text variant="chip" color={colors.goldText}>
                        {plan.note}
                      </Text>
                    ) : null}
                  </View>
                  <Text variant="title">{plan.priceLabel}</Text>
                </View>
                <View style={[styles.radio, active && styles.radioOn]} />
              </Pressable>
            );
          })}

          <Button
            label="Continue"
            onPress={activate}
            disabled={!selected}
            style={styles.continue}
          />
          <Text variant="meta" style={styles.paymentNote}>
            Payment would be handled by the App Store. This is a prototype — nothing is
            charged. Pay once, no auto-renewal.
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: space.md },
  title: { marginTop: space.sm },
  rule: { marginTop: space.md },
  intro: { marginTop: space.lg },
  lockedCard: { marginTop: space.xl, gap: space.sm },
  lockedTitle: { fontSize: 15 },
  plan: {
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.md,
  },
  planActive: { borderColor: colors.goldMid },
  planRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planDays: { fontSize: 15 },
  radio: {
    position: 'absolute',
    top: space.lg,
    right: space.lg,
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    opacity: 0.001,
  },
  radioOn: {},
  continue: { marginTop: space.sm },
  paymentNote: { marginTop: space.md, textAlign: 'center' },
  recommendation: { marginBottom: space.md },
  note: { fontStyle: 'italic', marginTop: -space.xs, marginLeft: space.xl },
  footnote: { marginTop: space.lg, textAlign: 'center', fontStyle: 'italic' },
});
