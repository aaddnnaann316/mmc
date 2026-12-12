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
} from '@/data';
import type { Centre, EventItem, Member, ScheduleEntry, Vendor } from '@/data/types';
import { colors, hairline, space } from '@/design/tokens';
import {
  Badge,
  Button,
  Card,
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
import { MemberRow, ActionBubble } from '@/components/app/MemberRow';
import { SectionHead } from '@/components/app/SectionHead';
import { GoldSplash } from '@/components/app/GoldSplash';
import { StickyHeader } from '@/components/app/StickyHeader';

type SheetKind = 'none' | 'centres' | 'schedule';

const GREETING = 'Assalaamualaikum wrwb';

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
    const [centreData, eventData, memberData, vendorData, scheduleData] = await Promise.all([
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
    toast.show(`Interest sent to ${member.displayName}. The mosque has been notified.`);
  };

  const approve = async () => {
    await devVouch();
    setSplash(true);
  };

  if (!centreId || (loading && !centre)) {
    return (
      <Screen>
        <Skeleton height={12} width={150} />
        <Skeleton height={22} width={260} style={{ marginTop: 10 }} />
        <Skeleton height={96} radiusValue={15} style={{ marginTop: space.xl }} />
        <SkeletonList rows={2} />
      </Screen>
    );
  }

  const shownMembers = pending ? members.slice(0, 2) : members;

  const todayKey = new Date().toDateString();
  const todayEvents = events.filter(
    (event) => new Date(event.startsAt).toDateString() === todayKey,
  );
  const upcomingEvents = events.filter(
    (event) => new Date(event.startsAt).toDateString() !== todayKey,
  );

  // Frozen header: mosque label + a single-line greeting.
  const header = (
    <StickyHeader
      text={`${GREETING}, ${viewer?.firstName ?? 'there'}`}
      textColor={pending ? colors.locked : colors.ink}
    />
  );

  return (
    <>
      <Screen
        header={header}
        footer={
          <View style={styles.devBar}>
            <Text variant="chip" color={colors.muted} style={styles.devLabel}>
              Demo only
            </Text>
            {pending ? (
              <Button label="Simulate mosque approval" onPress={approve} />
            ) : (
              <Button label="Revert to pending" variant="outline" onPress={devRevoke} />
            )}
          </View>
        }
      >
        <Text variant="meta" style={styles.statusLine}>
          {pending
            ? 'Request sent · usually answered within a day'
            : `${events.length} ${events.length === 1 ? 'event' : 'events'} in the next 7 days`}
        </Text>

        {centre ? (
          <CentreCard
            centre={centre}
            status={pending ? 'pending' : 'vouched'}
            schedule={schedule}
            onPress={() => setSheet('centres')}
            onPrayerPress={() => setSheet('schedule')}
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
                accessibilityLabel="Change mosque"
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

        {todayEvents.length > 0 ? (
          <>
            <SectionHead title="Today" />
            {todayEvents.slice(0, 2).map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                index={index}
                vendors={vendorsFor(event.vendorIds)}
              />
            ))}
          </>
        ) : null}

        <SectionHead
          title="Upcoming"
          action="All events"
          onAction={() => router.push('/(main)/events')}
        />

        {upcomingEvents.slice(0, pending ? 2 : 3).map((event, index) => (
          <EventCard
            key={event.id}
            event={event}
            index={index + 2}
            vendors={vendorsFor(event.vendorIds)}
          />
        ))}

        <SectionHead title="Members" />

        {shownMembers.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            locked={pending}
            actions={
              pending ? undefined : (
                <ActionBubble
                  icon={interest[member.id] ? 'heart' : 'heart-outline'}
                  label={
                    interest[member.id]
                      ? `Interest sent to ${member.displayName}`
                      : `Express interest in ${member.displayName}`
                  }
                  active={!!interest[member.id]}
                  onPress={() => void onExpressInterest(member)}
                />
              )
            }
          />
        ))}

        {pending ? (
          <Text variant="meta" style={styles.hint}>
            Unlocks when {centre?.name ?? 'your mosque'} approves you
          </Text>
        ) : null}

        <View style={styles.actions}>
          <Button
            label="View all events"
            variant="outline"
            onPress={() => router.push('/(main)/events')}
          />
          <Button
            label="Find a mosque near me"
            variant="ghost"
            onPress={() => router.push('/join-centre')}
          />
        </View>
      </Screen>

      <Sheet
        visible={sheet === 'centres'}
        onClose={() => setSheet('none')}
        title="Your mosques"
        subtitle="Trust does not transfer — each mosque vouches for you itself."
      >
        {viewer?.memberships.map((item) => (
          <ListRow
            key={item.centreId}
            title={item.centreId === 'riverside' ? 'Riverside Mosque' : item.centreId}
            subtitle={`${item.role === 'home' ? 'Home mosque' : 'Away mosque'} · ${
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
          label="Add another mosque"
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
        title="Mosque timings"
        subtitle="Provided by the mosque. Estimated times are computed."
      >
        {schedule.map((entry) => (
          <ListRow
            key={entry.id}
            title={entry.label}
            subtitle={
              entry.estimated ? 'Estimated' : entry.kind === 'prayer' ? 'Mosque provided' : undefined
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
        centreName={centre?.name ?? 'Your mosque'}
        onDone={() => {
          setSplash(false);
          toast.show('Welcome in.');
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  statusLine: { marginTop: space.md },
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
