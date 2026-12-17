import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors, hairline, radius, space } from '@/design/tokens';
import { Badge, Text } from '@/components/ui';
import type { EventItem, Vendor } from '@/data/types';

const PATTERNS = [
  require('../../../assets/patterns/p1.png'),
  require('../../../assets/patterns/p2.png'),
  require('../../../assets/patterns/p3.png'),
  require('../../../assets/patterns/p4.png'),
  require('../../../assets/patterns/p5.png'),
  require('../../../assets/patterns/p6.png'),
];

type Props = {
  event: EventItem;
  vendors?: Vendor[];
  muted?: boolean;
  index?: number;
};

function formatWhen(iso: string): string {
  const date = new Date(iso);
  const day = date.toLocaleDateString('en-US', { weekday: 'short' });
  const dayNumber = date.getDate();
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${day} ${dayNumber} ${month} · ${time}`;
}

/**
 * Tapping a card expands it in place — details first, navigation second. The full
 * page is still there, but it is no longer the only way to learn anything.
 */
export function EventCard({ event, vendors = [], muted = false, index = 0 }: Props) {
  const [open, setOpen] = useState(false);

  const seats =
    event.seatsLeft <= 0
      ? 'Full'
      : `${event.seatsLeft} ${event.seatsLeft === 1 ? 'seat' : 'seats'} left`;

  return (
    <View style={[styles.card, muted && styles.muted]}>
      <Pressable
        onPress={() => setOpen((value) => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${event.title}, ${formatWhen(event.startsAt)}, ${event.distanceMiles} miles away. Tap for details.`}
        style={styles.row}
      >
        <Image
          source={PATTERNS[index % PATTERNS.length]}
          style={styles.thumb}
          accessibilityIgnoresInvertColors
        />

        <View style={styles.body}>
          <View style={styles.chip}>
            <Badge label={formatWhen(event.startsAt)} tone={muted ? 'muted' : 'pista'} />
            {event.seekingVendors ? <Badge label="Seeking vendors" tone="gold" /> : null}
          </View>
          <Text variant="title" style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>
          <Text variant="meta" numberOfLines={1}>
            {seats} · {event.distanceMiles.toFixed(1)} mi
          </Text>
        </View>

        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={14}
          color={colors.muted}
        />
      </Pressable>

      {open ? (
        <View style={styles.details}>
          <Text variant="body" style={styles.description}>
            {event.description}
          </Text>

          <View style={styles.metaRow}>
            <Text variant="meta">{event.venue}</Text>
            <Text variant="meta">·</Text>
            <Text variant="meta">
              {Math.round(event.durationMinutes / 60) >= 1
                ? `${Math.round(event.durationMinutes / 60)} hr`
                : `${event.durationMinutes} min`}
            </Text>
            <Text variant="meta">·</Text>
            <Text variant="meta">{seats}</Text>
          </View>

          {vendors.length > 0 ? (
            <View style={styles.vendors}>
              <Text variant="chip" color={colors.goldText}>
                Involved
              </Text>
              <Text variant="meta">{vendors.map((vendor) => vendor.name).join(' · ')}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={() => router.push(`/event/${event.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${event.title}`}
            style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}
          >
            <Text variant="chip" color={colors.goldText}>
              Open full details
            </Text>
            <Ionicons name="arrow-forward" size={12} color={colors.goldText} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.lg,
    marginBottom: space.md,
    overflow: 'hidden',
  },
  muted: { backgroundColor: colors.lockedSurface, borderColor: colors.pistaDeep },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  thumb: {
    width: 56,
    height: 72,
    borderRadius: radius.sm + 2,
    backgroundColor: colors.pista,
  },
  body: { flex: 1 },
  chip: { marginBottom: space.sm, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  title: { fontSize: 15, marginBottom: 3 },
  details: {
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
    gap: space.sm,
  },
  description: { fontSize: 12.5, lineHeight: 19 },
  metaRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  vendors: { gap: 2, marginTop: 2 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: space.sm,
    paddingVertical: 4,
  },
  linkPressed: { opacity: 0.6 },
});
