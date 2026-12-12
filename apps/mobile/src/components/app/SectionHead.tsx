import { StyleSheet, View } from 'react-native';
import { colors, space } from '@/design/tokens';
import { Text } from '@/components/ui';

type Props = {
  title: string;
  action?: string;
  onAction?: () => void;
};

/**
 * Section header. Option A+C: no full-width rule — a short gold accent beside the
 * label does the structural work at a fraction of the visual weight.
 */
export function SectionHead({ title, action, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.left}>
        <View style={styles.accent} />
        <Text variant="title" style={styles.title}>
          {title}
        </Text>
      </View>
      {action ? (
        <Text
          variant="chip"
          color={colors.goldText}
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={action}
          suppressHighlighting
        >
          {action}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xl,
    marginBottom: space.md,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 2, flex: 1 },
  accent: {
    width: 28,
    height: 2,
    backgroundColor: colors.goldLine,
    flexShrink: 0,
  },
  title: { fontSize: 14.5 },
});
