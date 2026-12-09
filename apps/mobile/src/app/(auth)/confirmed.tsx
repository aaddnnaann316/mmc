import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { colors, space } from '@/design/tokens';
import { GoldRule, Text } from '@/components/ui';
import { Screen } from '@/components/ui/Screen';

/**
 * Transient confirmation. Deliberately small — a bubble, not a ceremony.
 * The gold splash is reserved for the centre's vouch, which is the real milestone.
 */
export default function Confirmed() {
  const appear = useSharedValue(0);

  useEffect(() => {
    appear.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) });
    const timer = setTimeout(() => router.replace('/'), 1300);
    return () => clearTimeout(timer);
  }, [appear]);

  const animated = useAnimatedStyle(() => ({
    opacity: appear.value,
    transform: [{ translateY: (1 - appear.value) * 10 }],
  }));

  return (
    <Screen scroll={false}>
      <View style={styles.center}>
        <Animated.View style={[styles.bubble, animated]}>
          <Text variant="title" color={colors.primary} style={styles.mark}>
            ✓
          </Text>
          <Text variant="title" style={styles.title}>
            Email confirmed
          </Text>
          <GoldRule width={48} style={styles.rule} />
          <Text variant="meta" style={styles.sub}>
            Next, find your centre
          </Text>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bubble: {
    alignItems: 'center',
    paddingHorizontal: space.xxl,
    paddingVertical: space.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  mark: { fontSize: 22, lineHeight: 26 },
  title: { marginTop: space.sm },
  rule: { marginTop: space.md },
  sub: { marginTop: space.md },
});
