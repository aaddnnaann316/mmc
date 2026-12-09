import { useState } from 'react';
import {
  TextInput,
  View,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  type KeyboardTypeOptions,
  type TextInputProps,
} from 'react-native';
import { colors, hairline, radius, space, fonts } from '@/design/tokens';
import { Text } from './Text';

type Props = Omit<TextInputProps, 'style'> & {
  label?: string;
  error?: string | null;
  hint?: string;
  style?: StyleProp<ViewStyle>;
  keyboardType?: KeyboardTypeOptions;
};

export function Input({ label, error, hint, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={style}>
      {label ? (
        <Text variant="chip" color={colors.muted} style={styles.label}>
          {label}
        </Text>
      ) : null}

      <TextInput
        {...rest}
        accessibilityLabel={label ?? rest.placeholder}
        placeholderTextColor={colors.muted}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          focused && styles.focused,
          !!error && styles.errored,
        ]}
      />

      {error ? (
        <Text variant="meta" color={colors.danger} style={styles.message}>
          {error}
        </Text>
      ) : hint ? (
        <Text variant="meta" style={styles.message}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: space.xs + 2 },
  input: {
    minHeight: 48,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    paddingHorizontal: space.md + 2,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.ink,
  },
  focused: { borderColor: colors.goldMid },
  errored: { borderColor: colors.danger },
  message: { marginTop: space.xs + 1 },
});
