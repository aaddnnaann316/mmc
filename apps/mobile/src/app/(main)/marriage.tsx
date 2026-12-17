import { useCallback, useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import { useSubscription } from '@/auth/SubscriptionProvider';
import {
  listIntroRequests,
  listIntroTemplates,
  listMembers,
  listShortlistedIds,
  listSubscriptionPlans,
  sendIntroRequest,
  toggleShortlist,
} from '@/data';
import type { IntroRequest, Member, SubscriptionPlan } from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  GoldRule,
  Screen,
  Sheet,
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

export default function Marriage() {
  const { viewer } = useAuth();
  const { active: subscribed, daysLeft, expireNow } = useSubscription();
  const toast = useToast();

  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [introSeen, setIntroSeen] = useState<boolean | null>(null);

  const [requests, setRequests] = useState<IntroRequest[]>([]);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [templates, setTemplates] = useState<string[]>([]);
  const [sheetMember, setSheetMember] = useState<Member | null>(null);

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
    setRequests(listIntroRequests());
    setShortlist(listShortlistedIds());
    setTemplates(listIntroTemplates());
    setLoading(false);
  }, [centreId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Returning from My Interests can change mutual/shortlist state — refresh.
  useFocusEffect(
    useCallback(() => {
      setRequests(listIntroRequests());
      setShortlist(listShortlistedIds());
    }, []),
  );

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

  const goToCheckout = () => {
    if (!selected) return;
    // Cast: typed routes are generated on `expo start`, not on export.
    router.push({ pathname: '/checkout', params: { planId: selected } } as unknown as Href);
  };

  const isInterested = (memberId: string) =>
    requests.some((item) => item.direction === 'sent' && item.memberId === memberId);

  const isShortlistedLocal = (memberId: string) => shortlist.includes(memberId);

  const isMutual = (memberId: string) =>
    requests.some((item) => item.memberId === memberId && item.status === 'mutual');

  const openIntroSheet = (member: Member) => {
    if (isInterested(member.id) || isMutual(member.id)) {
      toast.show(`A request to ${member.displayName} has already been sent.`);
      return;
    }
    setSheetMember(member);
  };

  const sendIntro = async (template: string) => {
    const member = sheetMember;
    if (!member) return;
    await sendIntroRequest(member.id, template);
    setRequests(listIntroRequests());
    setSheetMember(null);
    toast.show('Sent to the mosque.');
  };

  const onToggleShortlist = async (member: Member) => {
    const saved = await toggleShortlist(member.id);
    setShortlist(listShortlistedIds());
    toast.show(
      saved
        ? `${member.displayName} added to your shortlist.`
        : `${member.displayName} removed from your shortlist.`,
    );
  };

  const onDecline = (member: Member) => {
    setHidden((current) => ({ ...current, [member.id]: true }));
    toast.show(`${member.displayName} hidden. Your mosque is not told.`);
  };

  const visibleMembers = members.filter((member) => !hidden[member.id]);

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
          <Button label="Skip" variant="ghost" onPress={() => void dismissIntro()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <StickyHeader
          text="Marriage"
          hint={subscribed ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left` : undefined}
        />
      }
    >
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
      ) : subscribed ? (
        <>
          <Pressable
            onPress={() => router.push('/interests' as unknown as Href)}
            accessibilityRole="button"
            accessibilityLabel="My interests and shortlist"
            style={styles.interestsLink}
          >
            <Ionicons name="list-outline" size={14} color={colors.goldText} />
            <Text variant="chip" color={colors.goldText}>
              My interests & shortlist
            </Text>
            <Ionicons name="chevron-forward" size={12} color={colors.goldText} />
          </Pressable>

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
                photosUnlocked={isMutual(member.id)}
                showSubscriberTick
                actions={
                  <>
                    <ActionBubble
                      icon={isInterested(member.id) || isMutual(member.id) ? 'heart' : 'heart-outline'}
                      label={
                        isMutual(member.id)
                          ? `You and ${member.displayName} are mutual`
                          : isInterested(member.id)
                            ? `Request sent to ${member.displayName}`
                            : `Request an introduction to ${member.displayName}`
                      }
                      active={isInterested(member.id) || isMutual(member.id)}
                      onPress={() => openIntroSheet(member)}
                    />
                    <ActionBubble
                      icon={isShortlistedLocal(member.id) ? 'bookmark' : 'bookmark-outline'}
                      label={
                        isShortlistedLocal(member.id)
                          ? `${member.displayName} is in your shortlist`
                          : `Save ${member.displayName} to your shortlist`
                      }
                      active={isShortlistedLocal(member.id)}
                      onPress={() => void onToggleShortlist(member)}
                    />
                    <ActionBubble
                      icon="close"
                      label={`Not interested in ${member.displayName}`}
                      onPress={() => onDecline(member)}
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

          <Pressable
            onPress={() => void expireNow()}
            accessibilityRole="button"
            accessibilityLabel="Demo: expire this subscription"
            hitSlop={8}
            style={styles.demoExpire}
          >
            <Text variant="meta" color={colors.muted} style={styles.demoExpireText}>
              Demo only · expire subscription
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <SectionHead title="Recommended by your mosque" />
          {members.slice(0, 3).map((member) => (
            <Pressable
              key={member.id}
              onPress={() => toast.show('Subscribe below to open profiles.')}
              accessibilityRole="button"
              accessibilityLabel={`${member.displayName}, subscribed members see this profile`}
              style={({ pressed }) => [styles.previewCard, pressed && styles.previewPressed]}
            >
              <Avatar initials={member.initials} />
              <View style={styles.previewMain}>
                <Text variant="title" style={styles.previewName} numberOfLines={1}>
                  {member.displayName}
                </Text>
                <Text variant="meta">
                  {member.age} · {member.mutualConnections} mutual
                </Text>
              </View>
              <Badge label="Subscribe" tone="gold" />
            </Pressable>
          ))}
          <Text variant="meta" style={styles.previewHint}>
            Profiles are visible — a subscription opens them.
          </Text>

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
            onPress={goToCheckout}
            disabled={!selected}
            style={styles.continue}
          />
          <Text variant="meta" style={styles.paymentNote}>
            Pay once, no auto-renewal. This is a prototype — nothing is charged.
          </Text>
        </>
      )}

      <Sheet
        visible={!!sheetMember}
        onClose={() => setSheetMember(null)}
        title="Request an introduction"
        subtitle={sheetMember ? `Choose a message for ${sheetMember.displayName}` : undefined}
      >
        {templates.map((template) => (
          <Pressable
            key={template}
            onPress={() => void sendIntro(template)}
            accessibilityRole="button"
            accessibilityLabel={template}
            style={({ pressed }) => [styles.template, pressed && styles.templatePressed]}
          >
            <Text variant="body" color={colors.ink} style={styles.templateText}>
              {template}
            </Text>
            <Ionicons name="chevron-forward" size={13} color={colors.goldText} />
          </Pressable>
        ))}
      </Sheet>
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

  interestsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: space.xl,
  },

  includes: { paddingVertical: space.sm },
  includeRow: { paddingVertical: space.md },
  includeRowDivider: {
    borderBottomWidth: hairline,
    borderBottomColor: colors.border,
  },
  includeText: { fontSize: 12.5 },

  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    marginBottom: space.sm + 2,
  },
  previewPressed: { opacity: 0.8 },
  previewMain: { flex: 1 },
  previewName: { fontSize: 14.5 },
  previewHint: { marginTop: space.xs, marginBottom: space.sm },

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
  demoExpire: { marginTop: space.lg, alignItems: 'center', paddingVertical: space.sm },
  demoExpireText: { textDecorationLine: 'underline' },

  template: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    marginBottom: space.sm + 2,
    minHeight: 52,
  },
  templatePressed: { opacity: 0.7 },
  templateText: { flex: 1 },
});
