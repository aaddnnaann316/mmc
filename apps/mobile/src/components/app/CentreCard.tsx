import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, hairline, radius, space } from '@/design/tokens';
import { Badge, Card, Text } from '@/components/ui';
import type { Centre, MembershipStatus, ScheduleEntry } from '@/data/types';

type Props = {
  centre: Centre;
  status: MembershipStatus;
  onPress?: () => void;
  /** Prayer entries for today. Only `kind: 'prayer'` rows are shown. */
  schedule?: ScheduleEntry[];
  /** Tapping the prayer block opens the full timings sheet. */
  onPrayerPress?: () => void;
};

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(minutes: number): string {
  const hours24 = Math.floor(minutes / 60) % 24;
  const minutesPart = minutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutesPart).padStart(2, '0')} ${suffix}`;
}

export function CentreCard({ centre, status, onPress, schedule = [], onPrayerPress }: Props) {
  const verified = status === 'vouched';

  const prayers = useMemo(
    () =>
      schedule
        .filter((entry) => entry.kind === 'prayer')
        .map((entry) => ({ ...entry, minutes: toMinutes(entry.startTime) }))
        .sort((a, b) => a.minutes - b.minutes),
    [schedule],
  );

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const nextIndex = prayers.findIndex((entry) => entry.minutes >= nowMinutes);
  const resolvedIndex = nextIndex === -1 ? 0 : nextIndex;
  const next = prayers[resolvedIndex];
  const current = nextIndex === -1 ? prayers[prayers.length - 1] : prayers[nextIndex - 1];

  const minutesUntil =
    nextIndex === -1
      ? 24 * 60 - nowMinutes + (next?.minutes ?? 0)
      : (next?.minutes ?? 0) - nowMinutes;

  return (
    <Card
      goldEdge={verified}
      muted={!verified}
      onPress={onPress}
      accessibilityLabel={`${centre.name}. ${verified ? 'Verified' : 'Awaiting approval'}`}
    >
      <View style={styles.head}>
        <View style={styles.headText}>
          <Text variant="label" color={verified ? colors.goldText : colors.locked}>
            Your mosque
          </Text>
          <Text variant="title" style={styles.name} numberOfLines={2}>
            {centre.name}
          </Text>
          <Text variant="meta">
            {centre.city} · {centre.memberCount} members
          </Text>
        </View>
        <Badge
          label={verified ? 'Verified' : 'Awaiting approval'}
          tone={verified ? 'gold' : 'muted'}
        />
      </View>

      {prayers.length > 0 && next ? (
        <Pressable
          onPress={onPrayerPress}
          accessibilityRole="button"
          accessibilityLabel={`Next prayer ${next.label} at ${formatTime(next.minutes)}. Open full timings.`}
        >
          <View style={styles.nextRow}>
            <View>
              <Text variant="chip" color={colors.muted}>
                Next prayer
              </Text>
              <Text variant="title" style={styles.nextName}>
                {next.label}
              </Text>
            </View>
            <View style={styles.nextRight}>
              <Text variant="body" color={colors.ink} style={styles.nextWhen}>
                in {minutesUntil} {minutesUntil === 1 ? 'minute' : 'minutes'}
              </Text>
              <Text variant="meta">{formatTime(next.minutes)}</Text>
            </View>
          </View>

          <View style={styles.prayerRow}>
            {prayers.map((entry, index) => {
              const isNext = index === resolvedIndex;
              const isCurrent = current?.id === entry.id && !isNext;
              return (
                <View
                  key={entry.id}
                  style={[styles.prayer, isCurrent && styles.prayerNow, isNext && styles.prayerNext]}
                >
                  <Text
                    variant="chip"
                    color={isNext ? colors.goldText : isCurrent ? colors.primary : colors.locked}
                    style={styles.prayerName}
                  >
                    {entry.label}
                  </Text>
                  <Text
                    variant="meta"
                    color={colors.ink}
                    style={styles.prayerTime}
                  >
                    {entry.startTime}
                  </Text>
                </View>
              );
            })}
          </View>
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  headText: { flex: 1 },
  name: { marginTop: space.sm, marginBottom: 3, fontSize: 16 },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: space.md,
    paddingTop: space.md,
    borderTopWidth: hairline,
    borderTopColor: colors.cardMuted,
  },
  nextName: { fontSize: 16, marginTop: 2 },
  nextRight: { alignItems: 'flex-end' },
  nextWhen: { fontSize: 12.5 },
  prayerRow: { flexDirection: 'row', gap: 4, marginTop: space.md },
  prayer: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: radius.sm,
    borderWidth: hairline,
    borderColor: colors.transparent,
  },
  prayerNow: { backgroundColor: colors.pista, borderColor: '#C9D8B4' },
  prayerNext: { backgroundColor: colors.goldWash, borderColor: colors.goldLine },
  prayerName: { fontSize: 7.5 },
  prayerTime: { fontSize: 9.5, marginTop: 2, fontWeight: '600' },
});
