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
  /** Photos unlock only once both parties have agreed. */
  photosUnlocked?: boolean;
  /** Subscriber tick is a Marriage-only signal; leave off elsewhere. */
  showSubscriberTick?: boolean;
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

export function MemberRow({
  member,
  locked = false,
  actions,
  photosUnlocked = false,
  showSubscriberTick = false,
}: Props) {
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
          <View style={styles.nameRow}>
            <Text variant="title" style={styles.name} numberOfLines={1}>
              {member.displayName}
            </Text>
            {showSubscriberTick && member.subscriber ? (
              <Ionicons
                name="checkmark-circle"
                size={13}
                color={colors.goldText}
                accessibilityLabel="Subscribed member"
              />
            ) : null}
          </View>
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

          <View style={styles.photos}>
            {[1, 2, 3].map((number) => (
              <View
                key={number}
                style={[
                  styles.photoTile,
                  photosUnlocked ? styles.photoTileOpen : styles.photoTileLocked,
                ]}
              >
                <Ionicons
                  name={photosUnlocked ? 'person-outline' : 'lock-closed-outline'}
                  size={16}
                  color={photosUnlocked ? colors.primary : colors.locked}
                />
                <Text
                  variant="chip"
                  color={photosUnlocked ? colors.primary : colors.locked}
                  style={styles.photoLabel}
                >
                  Pic {number}
                </Text>
              </View>
            ))}
          </View>

          {!photosUnlocked ? (
            <Text variant="meta" style={styles.photoHint}>
              Photos unlock when you both agree.
            </Text>
          ) : null}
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
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  photos: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  photoTile: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: radius.md,
    borderWidth: hairline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  photoTileOpen: { backgroundColor: colors.pista, borderColor: colors.pistaDeep },
  photoTileLocked: { backgroundColor: colors.lockedSurface, borderColor: colors.pistaDeep },
  photoLabel: { fontSize: 7.5 },
  photoHint: { marginTop: space.xs },
});
