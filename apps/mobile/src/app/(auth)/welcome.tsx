import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router, type Href } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, space } from '@/design/tokens';
import { Button, GoldRule, Screen, Text } from '@/components/ui';

const { width } = Dimensions.get('window');

const panels = [
  {
    key: 'brand',
    body: 'Events, workshops and the people you already know — gathered from the mosque you belong to.',
  },
  {
    key: 'verified',
    title: 'Verified,\nnot open',
    body: 'Every member is vouched for by a real mosque. No open sign-ups, no strangers.',
  },
  {
    key: 'discreet',
    title: 'Discreet\nby design',
    body: 'We never store documents. Photos stay hidden until both people agree.',
  },
];

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const last = index === panels.length - 1;

  // The name drop: emblem arrives, then the wordmark rises, then the rule draws.
  const emblem = useSharedValue(0);
  const wordmark = useSharedValue(0);
  const rule = useSharedValue(0);

  useEffect(() => {
    emblem.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) });
    wordmark.value = withDelay(220, withTiming(1, { duration: 420 }));
    rule.value = withDelay(420, withTiming(1, { duration: 380 }));
  }, [emblem, rule, wordmark]);

  const emblemStyle = useAnimatedStyle(() => ({
    opacity: emblem.value,
    transform: [{ scale: 0.94 + emblem.value * 0.06 }],
  }));

  const wordmarkStyle = useAnimatedStyle(() => ({
    opacity: wordmark.value,
    transform: [{ translateY: (1 - wordmark.value) * 8 }],
  }));

  const ruleStyle = useAnimatedStyle(() => ({
    opacity: rule.value,
    transform: [{ scaleX: rule.value }],
  }));

  const goToAuth = () => router.replace('/(auth)/sign-in');

  const advance = () => {
    if (last) {
      goToAuth();
      return;
    }
    const next = index + 1;
    scroller.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };

  return (
    <Screen scroll={false} padded={false}>
      <View style={[styles.skipRow, { paddingTop: insets.top + space.sm }]}>
        <Text variant="label">MMC</Text>
        <Pressable
          onPress={goToAuth}
          accessibilityRole="button"
          accessibilityLabel="Skip introduction"
          hitSlop={12}
        >
          <Text variant="meta" color={colors.muted}>
            Skip
          </Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
        }}
        style={styles.pager}
      >
        {panels.map((panel) => (
          <View key={panel.key} style={[styles.panel, { width }]}>
            {panel.key === 'brand' ? (
              <>
                <Animated.View style={emblemStyle}>
                  <Image
                    source={require('../../../assets/splash-icon.png')}
                    style={styles.emblem}
                    resizeMode="contain"
                    accessibilityLabel="Muslim Mosque Connect emblem"
                  />
                </Animated.View>

                <Animated.View style={wordmarkStyle}>
                  <Text style={styles.wordmark}>Muslim Mosque Connect</Text>
                </Animated.View>

                <Animated.View style={[styles.ruleWrap, ruleStyle]}>
                  <GoldRule width={84} />
                </Animated.View>

                <Text variant="body" style={styles.body}>
                  {panel.body}
                </Text>
              </>
            ) : (
              <>
                <Text variant="display" style={styles.title}>
                  {panel.title}
                </Text>
                <GoldRule width={72} style={styles.rule} />
                <Text variant="body" style={styles.body}>
                  {panel.body}
                </Text>
              </>
            )}
          </View>
        ))}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.dots}>
          {panels.map((panel, dotIndex) => (
            <View
              key={panel.key}
              style={[styles.dot, dotIndex === index && styles.dotActive]}
            />
          ))}
        </View>
        <Button label={last ? 'Continue' : 'Next'} onPress={advance} />
        <Pressable
          onPress={() => router.push('/onboarding' as unknown as Href)}
          accessibilityRole="button"
          accessibilityLabel="List your mosque or business"
          hitSlop={8}
          style={styles.onboardLink}
        >
          <Text variant="meta" color={colors.goldText}>
            List your mosque or business
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  skipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
  },
  pager: { flex: 1 },
  panel: { paddingHorizontal: space.xl, justifyContent: 'center' },
  emblem: { width: 132, height: 132, alignSelf: 'center' },
  wordmark: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: 0.2,
    color: colors.ink,
    textAlign: 'center',
    marginTop: space.lg,
  },
  ruleWrap: { alignItems: 'center', marginTop: space.md },
  title: { marginTop: space.md, fontSize: 30, lineHeight: 36 },
  rule: { marginTop: space.lg, marginBottom: space.lg },
  body: { marginTop: space.lg, maxWidth: 320 },
  footer: { paddingHorizontal: space.lg, gap: space.lg },
  onboardLink: { alignItems: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7 },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.pistaDeep,
  },
  dotActive: { backgroundColor: colors.goldMid, width: 18 },
});
