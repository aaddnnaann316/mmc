import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, hairline, radius, space } from '@/design/tokens';
import { Text } from './Text';

type Tone = 'gold' | 'pista' | 'muted' | 'danger';

type Props = {
  label: string;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
};

/**
 * Status pill. The gold tone is the "verified" signal — do not use gold badges
 * for anything that is not earned.
 */
export function Badge({ label, tone = 'gold', style }: Props) {
  return (
    <View style={[styles.base, toneStyles[tone], style]}>
      <Text variant="chip" color={labelColors[tone]} style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: hairline,
    paddingHorizontal: space.sm + 1,
    paddingVertical: space.xs,
  },
  label: { fontSize: 8.5 },
});

const toneStyles = StyleSheet.create({
  gold: { backgroundColor: colors.goldWash, borderColor: colors.goldMid },
  pista: { backgroundColor: colors.pista, borderColor: colors.pistaDeep },
  muted: { backgroundColor: colors.cardMuted, borderColor: colors.border },
  danger: { backgroundColor: colors.dangerWash, borderColor: colors.danger },
});

const labelColors: Record<Tone, string> = {
  gold: colors.goldText,
  pista: colors.primary,
  muted: colors.locked,
  danger: colors.danger,
};
