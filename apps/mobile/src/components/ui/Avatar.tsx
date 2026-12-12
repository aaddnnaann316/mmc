import { StyleSheet, View } from 'react-native';
import { colors, fonts } from '@/design/tokens';
import { Text } from './Text';

type Size = 'sm' | 'md' | 'lg';

type Props = {
  /** Initials, e.g. "AK". Phase 0 deliberately has no photo upload. */
  initials: string;
  size?: Size;
  muted?: boolean;
};

/**
 * Soft-tinted placeholder avatar. Deliberately generic — no illustrations of
 * people, no generated faces. Tint is derived from the initials so the same
 * member always looks the same.
 */
const TINTS = ['#E9F0DA', '#F6EEDA', '#E4EDE8', '#F0E7E0', '#E7E9F0'] as const;
const INKS = ['#3F5B33', '#6E5A22', '#2E5244', '#6B4636', '#3A4463'] as const;

function pick(seed: string) {
  let hash = 0;
  for (let index = 0; index < seed.length; index++) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 9973;
  }
  const slot = hash % TINTS.length;
  return { background: TINTS[slot], ink: INKS[slot] };
}

export function Avatar({ initials, size = 'md', muted = false }: Props) {
  const dimensions = sizes[size];
  const tint = pick(initials);

  return (
    <View
      style={[
        styles.base,
        {
          width: dimensions,
          height: dimensions,
          borderRadius: dimensions / 2,
          backgroundColor: muted ? colors.pistaDeep : tint.background,
        },
      ]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Avatar ${initials}`}
    >
      <Text
        style={[
          styles.text,
          {
            fontSize: dimensions * 0.34,
            color: muted ? colors.locked : tint.ink,
          },
        ]}
      >
        {initials}
      </Text>
    </View>
  );
}

const sizes: Record<Size, number> = { sm: 28, md: 38, lg: 52 };

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  text: { fontFamily: fonts.serif, fontWeight: '600' },
});
