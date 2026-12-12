import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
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
import { MemberRow, ActionBubble } from '@/components/app/MemberRow';
import { SectionHead } from '@/components/app/SectionHead';
import { StickyHeader } from '@/components/app/StickyHeader';

const INTRO_KEY = 'mmc.marriageIntroSeen.v1';

const BENEFITS = [
  'Introductions curated by your mosque — a person, not an algorithm',
  'Every profile is identity-checked and vouched by their mosque',
  'Photos stay hidden until you both agree',
  'No unsolicited messages, no free-text chat',
  'Pay once for a fixed period — no auto-renewal',
];

type Decision = 'interest' | 'saved' | 'declined';

export default function Marriage() {
  const { viewer } = useAuth();
  const toast = useToast();

  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activated, setActivated] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [introSeen, setIntroSeen] = useState<boolean | null>(null);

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

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const seen = await SecureStore.getItemAsync(INTRO_KEY);
        if (active) setIntroSeen(seen === 'true');
      } catch {
        if (active) setIntroSeen(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const dismissIntro = async () => {
    setIntroSeen(true);
    try {
      await SecureStore.setItemAsync(INTRO_KEY, 'true');
    } catch {
      // Persisting is a nicety; failing must not block the screen.
    }
  };

  const activate = () => {
    if (!selected) return;
    setActivated(true);
    toast.show('Demo: no payment is taken. Access unlocked.');
  };

  const decide = async (member: Member, decision: Decision) => {
    setDecisions((current) => ({ ...current, [member.id]: decision }));

    if (decision === 'interest') {
      await expressInterest(member.id);
      toast.show(`Interest sent. ${member.displayName} will be asked to accept.`);
      return;
    }

    if (decision === 'saved') {
      toast.show(`${member.displayName} saved. You can return to this later.`);
      return;
    }

    toast.show(`${member.displayName} hidden. Your mosque is not told.`);
  };

  const visibleMembers = members.filter((member) => decisions[member.id] !== 'declined');

  if (loading || introSeen === null) {
    return (
      <Screen>
        <Skeleton height={28} width={200} />
        <Skeleton height={120} radiusValue={15} style={{ marginTop: space.xl }} />
      </Screen>
    );
  }

  // First-run intro. Once per install, skippable, and never shown again.
  if (!introSeen) {
    return (
      <Screen scroll={false}>
        <ScrollView
          contentContainerStyle={styles.introBody}
          showsVerticalScrollIndicator={false}
        >
          <Text variant="label">Before you begin</Text>
          <Text variant="display" style={styles.introTitle}>
            Marriage
          </Text>
          <GoldRule width={64} style={styles.introRule} />

          <Text variant="body" style={styles.introLead}>
            A private introduction service for members of your mosque. Nothing here is
            public, and nobody can message you without your consent.
          </Text>

          <View style={styles.benefits}>
            {BENEFITS.map((benefit) => (
              <View key={benefit} style={styles.benefitRow}>
                <View style={styles.benefitAccent} />
                <Text variant="body" style={styles.benefitText}>
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={styles.introActions}>
          <Button label="Continue" onPress={() => void dismissIntro()} />
          <Button
            label="Skip"
            variant="ghost"
            onPress={() => void dismissIntro()}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen header={<StickyHeader text="Marriage" />}>
      <Text variant="body" style={styles.intro}>
        Verified members only, introduced by your mosque. There is no swipe deck and no
        algorithm — a person at the mosque decides who might suit you.
      </Text>

      {!verified ? (
        <Card muted style={styles.lockedCard}>
          <Badge label="Locked" tone="muted" />
          <Text variant="title" style={styles.lockedTitle}>
            Verify with your mosque first
          </Text>
          <Text variant="meta">
            Marriage access opens once your mosque has vouched for you. That is what
            keeps this section to people the community actually knows.
          </Text>
        </Card>
      ) : activated ? (
        <>
          <SectionHead title="Recommended by your mosque" />
          {visibleMembers.length === 0 ? (
            <EmptyState
              title="No introductions yet"
              body="Your mosque will suggest people once they know you better."
            />
          ) : (
            visibleMembers.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                actions={
                  <>
                    <ActionBubble
                      icon={decisions[member.id] === 'interest' ? 'heart' : 'heart-outline'}
                      label={
                        decisions[member.id] === 'interest'
                          ? `Interested in ${member.displayName}`
                          : `Express interest in ${member.displayName}`
                      }
                      active={decisions[member.id] === 'interest'}
                      onPress={() => void decide(member, 'interest')}
                    />
                    <ActionBubble
                      icon={decisions[member.id] === 'saved' ? 'bookmark' : 'bookmark-outline'}
                      label={
                        decisions[member.id] === 'saved'
                          ? `${member.displayName} saved`
                          : `Save ${member.displayName} for later`
                      }
                      active={decisions[member.id] === 'saved'}
                      onPress={() => void decide(member, 'saved')}
                    />
                    <ActionBubble
                      icon="close"
                      label={`Not interested in ${member.displayName}`}
                      active={decisions[member.id] === 'declined'}
                      onPress={() => void decide(member, 'declined')}
                    />
                  </>
                }
              />
            ))
          )}
          <Text variant="meta" style={styles.footnote}>
            A note from the mosque, not from us. Photos stay hidden until both of you
            agree.
          </Text>
        </>
      ) : (
        <>
          <SectionHead title="What this includes" />
          <Card style={styles.includes}>
            {BENEFITS.slice(0, 3).map((benefit, index) => (
              <View
                key={benefit}
                style={[styles.includeRow, index < 2 && styles.includeRowDivider]}
              >
                <Text variant="body" style={styles.includeText}>
                  {benefit}
                </Text>
              </View>
            ))}
          </Card>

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
                {active ? (
                  <View style={styles.planCheck}>
                    <Text variant="chip" color={colors.goldText}>
                      Selected
                    </Text>
                  </View>
                ) : null}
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
  intro: { marginTop: space.lg },

  introBody: { paddingTop: space.xxl, paddingBottom: space.xl },
  introTitle: { marginTop: space.md, fontSize: 30, lineHeight: 34 },
  introRule: { marginTop: space.lg },
  introLead: { marginTop: space.lg },
  benefits: { marginTop: space.xl, gap: space.lg },
  benefitRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  benefitAccent: {
    width: 18,
    height: 2,
    backgroundColor: colors.goldLine,
    marginTop: 9,
    flexShrink: 0,
  },
  benefitText: { flex: 1 },
  introActions: {
    gap: space.sm,
    paddingBottom: space.lg,
    paddingTop: space.md,
  },

  lockedCard: { marginTop: space.xl, gap: space.sm },
  lockedTitle: { fontSize: 15 },

  includes: { paddingVertical: space.sm },
  includeRow: { paddingVertical: space.md },
  includeRowDivider: {
    borderBottomWidth: hairline,
    borderBottomColor: colors.border,
  },
  includeText: { fontSize: 12.5 },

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
  planCheck: { position: 'absolute', right: space.lg, bottom: space.md },
  continue: { marginTop: space.sm },
  paymentNote: { marginTop: space.md, textAlign: 'center' },

  footnote: { marginTop: space.lg, textAlign: 'center', fontStyle: 'italic' },
});
