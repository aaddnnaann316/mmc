import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { colors, space } from '@/design/tokens';
import { Text } from '@/components/ui';

type Props = {
  visible: boolean;
  centreName: string;
  onDone: () => void;
};

const HOLD_MS = 1100;
const FADE_MS = 380;

/**
 * The vouch moment. Gold is suppressed throughout the locked experience, so this
 * is the only screen where it arrives — which is what gives it weight.
 *
 * No confetti, no particles, no sound. Restraint is the tone.
 */
export function GoldSplash({ visible, centreName, onDone }: Props) {
  const backdrop = useSharedValue(0);
  const rule = useSharedValue(0);
  const copy = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    backdrop.value = withTiming(1, { duration: FADE_MS });
    rule.value = withTiming(1, {
      duration: 460,
      easing: Easing.out(Easing.cubic),
    });
    copy.value = withDelay(220, withTiming(1, { duration: 380 }));

    const fadeOut = setTimeout(() => {
      backdrop.value = withTiming(0, { duration: FADE_MS });
      copy.value = withTiming(0, { duration: FADE_MS });
    }, HOLD_MS + 700);

    const finish = setTimeout(onDone, HOLD_MS + 700 + FADE_MS);

    return () => {
      clearTimeout(fadeOut);
      clearTimeout(finish);
    };
  }, [backdrop, copy, onDone, rule, visible]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.value }));
  const ruleStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: rule.value }],
    opacity: rule.value,
  }));
  const copyStyle = useAnimatedStyle(() => ({
    opacity: copy.value,
    transform: [{ translateY: (1 - copy.value) * 8 }],
  }));

  if (!visible) return null;

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={onDone} accessibilityLabel="Continue">
      <Animated.View style={[styles.fill, backdropStyle]}>
        <Animated.View style={[styles.rule, ruleStyle]} />
        <Animated.View style={copyStyle}>
          <Text variant="label" style={styles.label}>
            Approved
          </Text>
          <Text variant="display" style={styles.centre} numberOfLines={2}>
            {centreName}
          </Text>
          <Text variant="meta" style={styles.line}>
            has approved you
          </Text>
        </Animated.View>
        <Animated.View style={[styles.rule, ruleStyle, styles.ruleBottom]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
  rule: {
    width: 120,
    height: 1,
    backgroundColor: colors.goldLine,
    marginVertical: space.xl,
  },
  ruleBottom: { marginTop: space.xl },
  label: { textAlign: 'center' },
  centre: { textAlign: 'center', marginTop: space.md, fontSize: 24, lineHeight: 30 },
  line: { textAlign: 'center', marginTop: space.sm },
});
