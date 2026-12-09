import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import {
  getCentre,
  getSchedule,
  listMembers,
  listUpcomingEvents,
  listVendors,
  expressInterest,
  hasExpressedInterest,
} from '@/data';
import type {
  Centre,
  EventItem,
  Member,
  ScheduleEntry,
  Vendor,
} from '@/data/types';
import { colors, hairline, space } from '@/design/tokens';
import {
  Badge,
  Button,
  Card,
  GoldRule,
  ListRow,
  Screen,
  Sheet,
  Skeleton,
  SkeletonList,
  Text,
  useToast,
} from '@/components/ui';
import { CentreCard } from '@/components/app/CentreCard';
import { EventCard } from '@/components/app/EventCard';
import { MemberRow } from '@/components/app/MemberRow';
import { SectionHead } from '@/components/app/SectionHead';
import { GoldSplash } from '@/components/app/GoldSplash';

type SheetKind = 'none' | 'centres' | 'schedule';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function relativeFrom(iso: string): string {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return `Requested ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Requested ${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.round(hours / 24);
  return `Requested ${days} ${days === 1 ? 'day' : 'days'} ago`;
}

export default function Home() {
  const { viewer, devVouch, devRevoke } = useAuth();
  const toast = useToast();

  const [centre, setCentre] = useState<Centre | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sheet, setSheet] = useState<SheetKind>('none');
  const [splash, setSplash] = useState(false);
  const [interest, setInterest] = useState<Record<string, boolean>>({});

  const centreId = viewer?.centreId ?? null;
  const pending = viewer?.tier === 'limited';
  const membership = viewer?.memberships.find((item) => item.centreId === centreId);

  const load = useCallback(async () => {
    if (!centreId) return;
    setLoading(true);
    const [centreData, eventData, memberData, vendorData, scheduleData] =
      await Promise.all([
        getCentre(centreId),
        listUpcomingEvents(centreId, 7),
        listMembers(centreId),
        listVendors(centreId),
        getSchedule(centreId),
      ]);
    setCentre(centreData ?? null);
    setEvents(eventData);
    setMembers(memberData);
    setVendors(vendorData);
    setSchedule(scheduleData);
    setLoading(false);
  }, [centreId]);

  useEffect(() => {
    void load();
  }, [load]);

  const vendorsFor = useMemo(
    () => (ids: string[]) => vendors.filter((vendor) => ids.includes(vendor.id)),
    [vendors],
  );

  const onExpressInterest = async (member: Member) => {
    await expressInterest(member.id);
    setInterest((current) => ({ ...current, [member.id]: true }));
    toast.show(`Interest sent to ${member.displayName}. The centre has been notified.`);
  };

  const approve = async () => {
    await devVouch();
    setSplash(true);
  };

  if (!centreId || (loading && !centre)) {
    return (
      <Screen>
        <View style={styles.loadingHead}>
          <Skeleton height={10} width={140} />
          <Skeleton height={28} width={220} style={{ marginTop: 14 }} />
        </View>
        <Skeleton height={96} radiusValue={15} style={{ marginTop: space.xl }} />
        <SkeletonList rows={2} />
      </Screen>
    );
  }

  const shownMembers = pending ? members.slice(0, 2) : members;

  return (
    <>
      <Screen
        footer={
          <View style={styles.devBar}>
            <Text variant="chip" color={colors.muted} style={styles.devLabel}>
              Demo only
            </Text>
            {pending ? (
              <Button label="Simulate centre approval" onPress={approve} />
            ) : (
              <Button label="Revert to pending" variant="outline" onPress={devRevoke} />
            )}
          </View>
        }
      >
        <View style={styles.head}>
          <Text variant="label" color={pending ? colors.locked : colors.goldText}>
            {centre?.name ?? 'Your centre'}
          </Text>
          <Text variant="display" style={styles.greet}>
            {greeting()},{'\n'}
            {viewer?.firstName ?? 'there'}
          </Text>
          <Text variant="meta" style={styles.sub}>
            {pending
              ? 'Request sent · usually answered within a day'
              : `${events.length} ${events.length === 1 ? 'event' : 'events'} in the next 7 days`}
          </Text>
          <GoldRule width={64} style={styles.rule} />
        </View>

        {centre ? (
          <CentreCard
            centre={centre}
            status={pending ? 'pending' : 'vouched'}
            onPress={() => setSheet('centres')}
          />
        ) : null}

        {pending && membership ? (
          <Card muted style={styles.pendingCard}>
            <View style={styles.pendingRow}>
              <Text variant="title" style={styles.pendingTitle}>
                Awaiting approval
              </Text>
              <Pressable
                onPress={() => setSheet('centres')}
                accessibilityRole="button"
                accessibilityLabel="Change centre"
                hitSlop={8}
              >
                <Text variant="meta" color={colors.muted} style={styles.underline}>
                  Change
                </Text>
              </Pressable>
            </View>
            <Text variant="meta">{relativeFrom(membership.requestedAt)}</Text>
          </Card>
        ) : null}

        <SectionHead
          title="Happening this week"
          action="All events"
          onAction={() => router.push('/(main)/events')}
        />

        {events.slice(0, pending ? 2 : 3).map((event) => (
          <EventCard
            key={event.id}
            event={event}
            vendors={vendorsFor(event.vendorIds)}
            onPress={() => router.push(`/event/${event.id}`)}
          />
        ))}

        <SectionHead title="Members" />

        {shownMembers.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            locked={pending}
            matched={!!interest[member.id]}
            onPress={() => void onExpressInterest(member)}
          />
        ))}

        {pending ? (
          <Text variant="meta" style={styles.hint}>
            Unlocks when {centre?.name ?? 'your centre'} approves you
          </Text>
        ) : null}

        <SectionHead
          title="Today"
          action="Full week"
          onAction={() => setSheet('schedule')}
        />

        {schedule.slice(0, 4).map((entry) => (
          <ListRow
            key={entry.id}
            title={entry.label}
            subtitle={entry.estimated ? 'Estimated time' : undefined}
            right={
              <Text variant="meta" color={colors.ink}>
                {entry.startTime}
              </Text>
            }
            onPress={() => setSheet('schedule')}
          />
        ))}

        <View style={styles.actions}>
          <Button
            label="View all events"
            variant="outline"
            onPress={() => router.push('/(main)/events')}
          />
          <Button
            label="Find a centre near me"
            variant="ghost"
            onPress={() => router.push('/join-centre')}
          />
        </View>
      </Screen>

      <Sheet
        visible={sheet === 'centres'}
        onClose={() => setSheet('none')}
        title="Your centres"
        subtitle="Trust does not transfer — each centre vouches for you itself."
      >
        {viewer?.memberships.map((item) => (
          <ListRow
            key={item.centreId}
            title={item.centreId === 'riverside' ? 'Riverside Community Centre' : item.centreId}
            subtitle={`${item.role === 'home' ? 'Home centre' : 'Away centre'} · ${
              item.status === 'vouched' ? 'Verified' : 'Awaiting approval'
            }`}
            right={
              <Badge
                label={item.status === 'vouched' ? 'Verified' : 'Pending'}
                tone={item.status === 'vouched' ? 'gold' : 'muted'}
              />
            }
          />
        ))}
        <Button
          label="Add another centre"
          variant="outline"
          onPress={() => {
            setSheet('none');
            router.push('/join-centre');
          }}
          style={styles.sheetAction}
        />
      </Sheet>

      <Sheet
        visible={sheet === 'schedule'}
        onClose={() => setSheet('none')}
        title="Centre timings"
        subtitle="Provided by the centre. Estimated times are computed."
      >
        {schedule.map((entry) => (
          <ListRow
            key={entry.id}
            title={entry.label}
            subtitle={
              entry.estimated
                ? 'Estimated'
                : entry.kind === 'prayer'
                  ? 'Centre provided'
                  : undefined
            }
            right={
              <Text variant="meta" color={colors.ink}>
                {entry.startTime}
                {entry.endTime ? ` – ${entry.endTime}` : ''}
              </Text>
            }
            divider
          />
        ))}
      </Sheet>

      <GoldSplash
        visible={splash}
        centreName={centre?.name ?? 'Your centre'}
        onDone={() => {
          setSplash(false);
          toast.show('Welcome in.');
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: space.md },
  greet: { marginTop: space.sm, fontSize: 27, lineHeight: 32 },
  sub: { marginTop: space.sm },
  rule: { marginTop: space.lg },
  pendingCard: { marginTop: space.md },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  pendingTitle: { fontSize: 14.5 },
  underline: { textDecorationLine: 'underline' },
  hint: { textAlign: 'center', marginTop: space.sm, fontStyle: 'italic' },
  actions: { marginTop: space.xl, gap: space.sm },
  loadingHead: { paddingTop: space.xl },
  devBar: {
    borderTopWidth: hairline,
    borderTopColor: colors.border,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.sm,
    gap: space.sm,
    backgroundColor: colors.surface,
  },
  devLabel: { textAlign: 'center' },
  sheetAction: { marginTop: space.lg },
});
