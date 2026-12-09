import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, fonts, radius, space, type as typeScale } from '@/design/tokens';
import { Text } from './Text';

type Variant = 'primary' | 'outline' | 'ghost';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  /** Optional element rendered to the left of the label. */
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  style,
}: Props) {
  const inert = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inert, busy: loading }}
      accessibilityLabel={label}
      disabled={inert}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'primary' && pressed && !inert && styles.primaryPressed,
        variant === 'outline' && styles.outline,
        variant === 'ghost' && styles.ghost,
        inert && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.onPrimary : colors.primary}
        />
      ) : (
        <View style={styles.inner}>
          {icon}
          <Text
            variant={variant === 'outline' ? 'chip' : 'button'}
            color={
              variant === 'primary'
                ? colors.onPrimary
                : variant === 'outline'
                  ? colors.goldText
                  : colors.primary
            }
            style={variant === 'outline' ? styles.outlineLabel : undefined}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  primary: { backgroundColor: colors.primary },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  outline: {
    backgroundColor: colors.transparent,
    borderWidth: 1,
    borderColor: colors.goldLine,
  },
  ghost: { backgroundColor: colors.transparent },
  disabled: { opacity: 0.45 },
  inner: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  outlineLabel: { fontFamily: fonts.serif, fontSize: 12.5, letterSpacing: 0.4 },
});
