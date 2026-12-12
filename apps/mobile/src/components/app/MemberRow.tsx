import { useState, type ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { colors, hairline, radius, space } from '@/design/tokens';
import { Avatar, Badge, Text } from '@/components/ui';
import type { Member } from '@/data/types';

type Props = {
  member: Member;
  /** Frosted, non-interactive. Shows the value without disclosing it. */
  locked?: boolean;
  /** Small bubble actions stacked on the right. */
  actions?: ReactNode;
};

/** Circular icon button used inside cards. */
export function ActionBubble({
  icon,
  label,
  active = false,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      hitSlop={6}
      style={({ pressed }) => [
        styles.bubble,
        active && styles.bubbleActive,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons
        name={icon}
        size={15}
        color={active ? colors.goldText : colors.muted}
      />
    </Pressable>
  );
}

export function MemberRow({ member, locked = false, actions }: Props) {
  const [open, setOpen] = useState(false);

  if (locked) {
    return (
      <View style={[styles.card, styles.lockedCard]}>
        <View
          style={styles.lockedContent}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
        >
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
    <View style={[styles.card, open && styles.cardOpen]}>
      <Pressable
        onPress={() => setOpen((value) => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${member.displayName}. Tap for details.`}
        style={styles.row}
      >
        <Avatar initials={member.initials} />

        <View style={styles.main}>
          <Text variant="title" style={styles.name} numberOfLines={1}>
            {member.displayName}
          </Text>
          <Text variant="meta" numberOfLines={1}>
            {member.age} · {member.mutualConnections} mutual
          </Text>
        </View>

        {actions ? <View style={styles.actions}>{actions}</View> : null}

        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={14}
          color={colors.muted}
          style={styles.chevron}
        />
      </Pressable>

      {open ? (
        <View style={styles.details}>
          <Text variant="meta" style={styles.note}>
            “{member.curatorNote}”
          </Text>
          <View style={styles.detailRow}>
            <Text variant="chip" color={colors.muted}>
              Vouched by the mosque
            </Text>
            <Text variant="chip" color={colors.muted}>
              {member.mutualConnections} mutual
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.lg,
    marginBottom: space.sm + 2,
    overflow: 'hidden',
  },
  cardOpen: { borderColor: colors.pistaDeep },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    minHeight: 64,
  },
  lockedCard: {
    backgroundColor: colors.lockedSurface,
    borderColor: colors.pistaDeep,
    minHeight: 64,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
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
  actions: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  bubble: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleActive: { borderColor: colors.goldMid, backgroundColor: colors.goldWash },
  pressed: { opacity: 0.65 },
  chevron: { marginLeft: 2 },
  details: {
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
    paddingTop: 0,
    gap: space.sm,
  },
  note: { fontStyle: 'italic' },
  detailRow: { flexDirection: 'row', gap: space.md, flexWrap: 'wrap' },
});
