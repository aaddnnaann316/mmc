import { StyleSheet, View } from 'react-native';
import { colors, space } from '@/design/tokens';
import { GoldRule, Text } from '@/components/ui';

type Props = {
  title: string;
  action?: string;
  onAction?: () => void;
};

/** Section header with the gold hairline that gives the layout its structure. */
export function SectionHead({ title, action, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text variant="title" style={styles.title}>
          {title}
        </Text>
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
      <GoldRule width="100%" style={styles.rule} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: space.xl, marginBottom: space.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm + 2,
  },
  title: { fontSize: 14.5 },
  rule: { opacity: 0.9 },
});
