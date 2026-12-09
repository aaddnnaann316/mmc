import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, space } from '@/design/tokens';
import { Text } from './Text';

type ToastState = { message: string; id: number } | null;

const ToastContext = createContext<{ show: (message: string) => void }>({
  show: () => {},
});

const DURATION = 2600;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progress = useSharedValue(0);
  const insets = useSafeAreaInsets();

  const show = useCallback(
    (message: string) => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, id: Date.now() });
      progress.value = withTiming(1, { duration: 180 });
      timer.current = setTimeout(() => {
        progress.value = withTiming(0, { duration: 180 });
        setToast(null);
      }, DURATION);
    },
    [progress],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const animated = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 12 }],
  }));

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View
          pointerEvents="none"
          style={[styles.layer, { bottom: insets.bottom + 88 }]}
        >
          <Animated.View
            style={[styles.toast, animated]}
            accessible
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            <Text variant="meta" color={colors.onPrimary} style={styles.text}>
              {toast.message}
            </Text>
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    alignItems: 'center',
  },
  toast: {
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    maxWidth: 340,
  },
  text: { color: colors.onPrimary },
});
