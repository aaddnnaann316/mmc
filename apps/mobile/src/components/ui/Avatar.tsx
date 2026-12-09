import { StyleSheet, View } from 'react-native';
import { colors, fonts } from '@/design/tokens';
import { Text } from './Text';

type Size = 'sm' | 'md' | 'lg';

type Props = {
  /** Initials, e.g. "AK". Not an image — Phase 0 deliberately has no photo upload. */
  initials: string;
  size?: Size;
  muted?: boolean;
  tone?: 'ink' | 'pista';
};

export function Avatar({ initials, size = 'md', muted = false, tone = 'ink' }: Props) {
  const dimensions = sizes[size];

  return (
    <View
      style={[
        styles.base,
        { width: dimensions, height: dimensions, borderRadius: dimensions / 2 },
        muted
          ? styles.muted
          : tone === 'ink'
            ? styles.ink
            : styles.pista,
      ]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Avatar ${initials}`}
    >
      <Text
        style={[
          styles.text,
          { fontSize: dimensions * 0.34 },
          { color: muted ? colors.locked : tone === 'ink' ? colors.onPrimary : colors.primary },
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
  ink: { backgroundColor: colors.ink },
  pista: { backgroundColor: colors.pista },
  muted: { backgroundColor: colors.pistaDeep },
  text: { fontFamily: fonts.serif, fontWeight: '600' },
});
