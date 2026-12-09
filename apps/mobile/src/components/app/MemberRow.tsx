import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View } from 'react-native';
import { colors, hairline, radius, space } from '@/design/tokens';
import { Avatar, Badge, Text } from '@/components/ui';
import type { Member } from '@/data/types';

type Props = {
  member: Member;
  /** Frosted, non-interactive. Shows the value without disclosing it. */
  locked?: boolean;
  matched?: boolean;
  onPress?: () => void;
};

export function MemberRow({ member, locked = false, matched = false, onPress }: Props) {
  if (locked) {
    return (
      <View style={[styles.row, styles.lockedRow]}>
        <View style={styles.lockedContent} accessible={false} importantForAccessibility="no-hide-descendants">
          <Avatar initials={member.initials} muted />
          <View style={styles.main}>
            <Text variant="title" style={styles.name} numberOfLines={1}>
              {member.displayName}
            </Text>
            <Text variant="meta" numberOfLines={1}>
              Vouched · {member.mutualConnections} mutual
            </Text>
          </View>
        </View>

        {Platform.OS === 'web' ? (
          <View style={styles.fakeFrost} />
        ) : (
          <BlurView intensity={14} tint="light" style={StyleSheet.absoluteFill} />
        )}

        <View style={styles.lockChipWrap}>
          <Badge label="Locked" tone="gold" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Avatar initials={member.initials} />
      <View style={styles.main}>
        <Text variant="title" style={styles.name} numberOfLines={1}>
          {member.displayName}
        </Text>
        <Text variant="meta" numberOfLines={2}>
          {member.age} · {member.mutualConnections} mutual
        </Text>
      </View>
      <Text
        variant="chip"
        color={colors.goldText}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={
          matched ? `Interest sent to ${member.displayName}` : `Express interest in ${member.displayName}`
        }
      >
        {matched ? 'Sent' : 'Interest'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    marginBottom: space.sm + 2,
    overflow: 'hidden',
    minHeight: 64,
  },
  lockedRow: { backgroundColor: colors.lockedSurface, borderColor: colors.pistaDeep },
  lockedContent: { flexDirection: 'row', alignItems: 'center', gap: space.md, flex: 1 },
  lockChipWrap: { position: 'absolute', right: space.md },
  fakeFrost: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(250,251,244,0.72)',
  },
  main: { flex: 1 },
  name: { fontSize: 14.5, marginBottom: 2 },
});
