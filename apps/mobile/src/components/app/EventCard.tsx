import { StyleSheet, View } from 'react-native';
import { colors, hairline, radius, space } from '@/design/tokens';
import { Badge, Card, Text } from '@/components/ui';
import type { EventItem, Vendor } from '@/data/types';

type Props = {
  event: EventItem;
  vendors?: Vendor[];
  onPress?: () => void;
  muted?: boolean;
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

export function EventCard({ event, vendors = [], onPress, muted = false }: Props) {
  const venue = event.venue;
  const seats =
    event.seatsLeft <= 0
      ? 'Full'
      : `${event.seatsLeft} ${event.seatsLeft === 1 ? 'seat' : 'seats'} left`;

  return (
    <Card
      onPress={onPress}
      muted={muted}
      accessibilityLabel={`${event.title}, ${formatWhen(event.startsAt)}, ${venue}, ${seats}`}
      style={styles.card}
    >
      <View style={styles.chip}>
        <Badge label={formatWhen(event.startsAt)} tone={muted ? 'muted' : 'pista'} />
      </View>
      <Text variant="title" style={styles.title} numberOfLines={2}>
        {event.title}
      </Text>
      <Text variant="meta" numberOfLines={1}>
        {seats} · {venue}
      </Text>
      {vendors.length > 0 ? (
        <Text variant="meta" color={colors.goldText} style={styles.vendor} numberOfLines={1}>
          {vendors.map((vendor) => vendor.name).join(' · ')}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: space.md },
  chip: { marginBottom: space.sm },
  title: { fontSize: 15.5, marginBottom: 3 },
  vendor: { marginTop: space.sm, fontSize: 10.5 },
});

export const cardBorder = { borderWidth: hairline, borderColor: colors.border, borderRadius: radius.lg };
