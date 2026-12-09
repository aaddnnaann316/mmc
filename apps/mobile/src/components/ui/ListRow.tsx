import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, hairline, space } from '@/design/tokens';
import { Text } from './Text';

type Props = {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  /** Draw a hairline under the row. Off for the last item in a list. */
  divider?: boolean;
  accessibilityLabel?: string;
};

export function ListRow({
  title,
  subtitle,
  left,
  right,
  onPress,
  divider = true,
  accessibilityLabel,
}: Props) {
  const content = (
    <View style={[styles.row, divider && styles.divider]}>
      {left ? <View style={styles.left}>{left}</View> : null}
      <View style={styles.main}>
        <Text variant="title" style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="meta" numberOfLines={2} style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${title}. ${subtitle ?? ''}`}
      style={({ pressed }) => (pressed ? styles.pressed : undefined)}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingVertical: space.md,
    gap: space.md,
  },
  divider: { borderBottomWidth: hairline, borderBottomColor: colors.border },
  left: { flexShrink: 0 },
  main: { flex: 1 },
  title: { fontSize: 15 },
  subtitle: { marginTop: 2 },
  right: { flexShrink: 0, alignItems: 'flex-end' },
  pressed: { opacity: 0.7 },
});
