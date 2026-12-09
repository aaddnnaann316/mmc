import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, goldRuleHeight, hairline } from '@/design/tokens';

type Props = {
  /** Gold is the default: it separates sections. Use subtle for dividers. */
  tone?: 'gold' | 'subtle';
  width?: number | `${number}%`;
  style?: StyleProp<ViewStyle>;
};

export function GoldRule({ tone = 'gold', width = '100%', style }: Props) {
  return (
    <View
      style={[
        styles.rule,
        tone === 'gold' ? styles.gold : styles.subtle,
        { width },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  rule: { height: goldRuleHeight },
  gold: { backgroundColor: colors.goldLine },
  subtle: { backgroundColor: colors.border, height: hairline },
});
