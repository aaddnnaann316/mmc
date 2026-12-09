import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, goldEdgeHeight, hairline, radius, space } from '@/design/tokens';

type Props = {
  children: ReactNode;
  /** Gold 2px edge across the top. Reserve for the centre card and earned states. */
  goldEdge?: boolean;
  onPress?: () => void;
  muted?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Card({
  children,
  goldEdge = false,
  onPress,
  muted = false,
  style,
  accessibilityLabel,
}: Props) {
  const content = (
    <View
      style={[
        styles.card,
        muted && styles.muted,
        goldEdge && styles.goldEdge,
        style,
      ]}
    >
      {children}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => (pressed ? styles.pressed : undefined)}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: space.lg,
  },
  muted: {
    backgroundColor: colors.lockedSurface,
    borderColor: colors.pistaDeep,
  },
  goldEdge: {
    borderTopWidth: goldEdgeHeight,
    borderTopColor: colors.goldLine,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  pressed: { opacity: 0.85 },
});
