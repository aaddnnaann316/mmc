import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius } from '@/design/tokens';

type Props = {
  height?: number;
  width?: number | `${number}%`;
  radiusValue?: number;
  style?: StyleProp<ViewStyle>;
};

export function Skeleton({ height = 14, width = '100%', radiusValue = radius.sm, style }: Props) {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.85, { duration: 800 }), -1, true);
  }, [opacity]);

  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.block,
        { height, width, borderRadius: radiusValue },
        animated,
        style,
      ]}
    />
  );
}

export function SkeletonList({ rows = 3 }: { rows?: number }) {
  return (
    <View>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} height={72} radiusValue={radius.lg} style={styles.row} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.pistaDeep },
  row: { marginBottom: 10 },
});
