import { StyleSheet, View } from 'react-native';
import { colors, space } from '@/design/tokens';
import { Badge, Card, Text } from '@/components/ui';
import type { Centre } from '@/data/types';
import type { MembershipStatus } from '@/data/types';

type Props = {
  centre: Centre;
  status: MembershipStatus;
  onPress?: () => void;
};

export function CentreCard({ centre, status, onPress }: Props) {
  const verified = status === 'vouched';

  return (
    <Card
      goldEdge={verified}
      muted={!verified}
      onPress={onPress}
      accessibilityLabel={`${centre.name}. ${verified ? 'Verified' : 'Awaiting approval'}`}
    >
      <Text variant="label" color={verified ? colors.goldText : colors.locked}>
        Your centre
      </Text>
      <Text variant="title" style={styles.name} numberOfLines={2}>
        {centre.name}
      </Text>
      <Text variant="meta">
        {centre.city} · {centre.memberCount} members
      </Text>
      <View style={styles.badge}>
        <Badge label={verified ? 'Verified' : 'Awaiting approval'} tone={verified ? 'gold' : 'muted'} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  name: { marginTop: space.sm, marginBottom: 3, fontSize: 16 },
  badge: { marginTop: space.md },
});
