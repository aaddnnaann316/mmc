import { StyleSheet, View } from 'react-native';
import { colors, space } from '@/design/tokens';
import { Text } from './Text';
import { Button } from './Button';

type Props = {
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Every list in the app must define one of these. No blank screens. */
export function EmptyState({ title, body, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="title" style={styles.title}>
        {title}
      </Text>
      {body ? (
        <Text variant="meta" style={styles.body}>
          {body}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="outline"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: space.xxl,
    paddingHorizontal: space.lg,
    alignItems: 'center',
  },
  title: { textAlign: 'center' },
  body: { textAlign: 'center', marginTop: space.sm, maxWidth: 280 },
  action: { marginTop: space.lg, alignSelf: 'stretch' },
});
