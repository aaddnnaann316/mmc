import { ImageBackground, Pressable, StyleSheet, View } from 'react-native';
import { colors, fonts, radius, space } from '@/design/tokens';
import { Text } from '@/components/ui';
import type { EventItem } from '@/data/types';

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
  index: number;
  onPress: () => void;
};

/**
 * Carousel tile. The artwork is a generated geometric motif, not photography —
 * offline-safe and on-palette. Swap `PATTERNS` for real images when available.
 */
export function EventTile({ event, index, onPress }: Props) {
  const date = new Date(event.startsAt);
  const day = date.getDate();
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${month} ${day}, ${time}, ${event.distanceMiles} miles away`}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
    >
      <ImageBackground
        source={PATTERNS[index % PATTERNS.length]}
        style={styles.tile}
        imageStyle={styles.tileImage}
      >
        <View>
          <Text style={styles.day}>{day}</Text>
          <Text style={styles.month}>{month}</Text>
        </View>

        <View style={styles.foot}>
          <Text variant="title" style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>
          <Text variant="meta" style={styles.meta} numberOfLines={1}>
            {time} · {event.distanceMiles.toFixed(1)} mi
          </Text>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginRight: space.md },
  pressed: { opacity: 0.85 },
  tile: {
    width: 160,
    height: 200,
    borderRadius: radius.lg,
    padding: space.md + 2,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  tileImage: { borderRadius: radius.lg },
  day: {
    fontFamily: fonts.serif,
    fontSize: 40,
    lineHeight: 42,
    color: colors.ink,
    letterSpacing: -1,
  },
  month: {
    fontFamily: fonts.serif,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.muted,
    marginTop: 2,
  },
  foot: { gap: 2 },
  title: { fontSize: 13.5, lineHeight: 17 },
  meta: { fontSize: 10 },
});
