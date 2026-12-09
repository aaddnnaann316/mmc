import { useRef, useState, type ComponentRef } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '@/design/tokens';
import { Button, GoldRule, Screen, Text } from '@/components/ui';

const { width } = Dimensions.get('window');

const panels = [
  {
    label: 'One',
    title: 'Your community,\nin one place',
    body: 'Events, workshops and the people you already know — gathered from the centre you belong to.',
  },
  {
    label: 'Two',
    title: 'Verified,\nnot open',
    body: 'Every member is vouched for by a real community centre. No open sign-ups, no strangers.',
  },
  {
    label: 'Three',
    title: 'Discreet\nby design',
    body: 'We never store documents. Photos stay hidden until both people agree.',
  },
];

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const last = index === panels.length - 1;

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
          <View key={panel.label} style={[styles.panel, { width }]}>
            <Text variant="label">{panel.label}</Text>
            <Text variant="display" style={styles.title}>
              {panel.title}
            </Text>
            <GoldRule width={72} style={styles.rule} />
            <Text variant="body" style={styles.body}>
              {panel.body}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.dots}>
          {panels.map((panel, dotIndex) => (
            <View
              key={panel.label}
              style={[styles.dot, dotIndex === index && styles.dotActive]}
            />
          ))}
        </View>
        <Button label={last ? 'Continue' : 'Next'} onPress={advance} />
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
  title: { marginTop: space.md, fontSize: 30, lineHeight: 36 },
  rule: { marginTop: space.lg, marginBottom: space.lg },
  body: { maxWidth: 320 },
  footer: { paddingHorizontal: space.lg, gap: space.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7 },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.pistaDeep,
  },
  dotActive: { backgroundColor: colors.goldMid, width: 18 },
});
