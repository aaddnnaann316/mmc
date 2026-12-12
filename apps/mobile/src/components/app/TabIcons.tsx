import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

type Props = {
  focused: boolean;
  color: string;
  size?: number;
};

/** Home — stock outline/filled pair. */
export function HomeIcon({ focused, color, size = 22 }: Props) {
  return <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />;
}

/** Events — calendar outline/filled pair. */
export function EventsIcon({ focused, color, size = 22 }: Props) {
  return (
    <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={size} color={color} />
  );
}

/**
 * Marriage — two linked bands.
 *
 * Offset vertically rather than side by side: a horizontal pair reads as a Venn
 * diagram, an offset pair reads as interlocking rings. The right band is drawn
 * last so it crosses over the left one, which is what sells the link at 22px.
 */
export function RingsIcon({ focused, color, size = 22 }: Props) {
  const ring = Math.round(size * 0.6);
  const drop = Math.round(size * 0.26);
  const stroke = focused ? 2.1 : 1.6;

  return (
    <View style={{ width: size, height: ring + drop }}>
      <View
        style={[
          styles.ring,
          {
            top: 0,
            left: 0,
            width: ring,
            height: ring,
            borderRadius: ring / 2,
            borderWidth: stroke,
            borderColor: color,
          },
        ]}
      />
      <View
        style={[
          styles.ring,
          {
            top: drop,
            left: size - ring,
            width: ring,
            height: ring,
            borderRadius: ring / 2,
            borderWidth: stroke,
            borderColor: color,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute' },
});
