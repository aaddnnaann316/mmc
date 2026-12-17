import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, hairline, radius, space } from '@/design/tokens';
import { Sheet } from './Sheet';
import { ListRow } from './ListRow';
import { Text } from './Text';

type Props = {
  label?: string;
  value: string | null;
  options: string[];
  onChange: (value: string) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
};

/** Dropdown styled like Input; options open in a sheet. */
export function Select({ label, value, options, onChange, placeholder = 'Choose', style }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={style}>
      {label ? (
        <Text variant="chip" color={colors.muted} style={styles.label}>
          {label}
        </Text>
      ) : null}

      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label ?? 'Select'}: ${value ?? placeholder}`}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        <Text variant="body" color={value ? colors.ink : colors.muted} numberOfLines={1}>
          {value ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={14} color={colors.muted} />
      </Pressable>

      <Sheet visible={open} onClose={() => setOpen(false)} title={label ?? 'Choose'}>
        {options.map((option) => (
          <ListRow
            key={option}
            title={option}
            onPress={() => {
              onChange(option);
              setOpen(false);
            }}
            right={
              option === value ? (
                <Ionicons name="checkmark" size={15} color={colors.goldText} />
              ) : null
            }
            divider
          />
        ))}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: space.xs + 2 },
  field: {
    minHeight: 48,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    paddingHorizontal: space.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  pressed: { opacity: 0.8 },
});
