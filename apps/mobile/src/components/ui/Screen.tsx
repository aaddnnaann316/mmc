import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { colors, space } from '@/design/tokens';

type Props = {
  children: ReactNode;
  /** Wrap in a ScrollView. Use for any screen with a list or long copy. */
  scroll?: boolean;
  /** Horizontal padding. Set false for full-bleed heroes. */
  padded?: boolean;
  /** Render above the ScrollView, outside the scroll area. */
  header?: ReactNode;
  /** Render pinned to the bottom, outside the scroll area. */
  footer?: ReactNode;
  background?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /**
   * Safe-area edges to respect. Defaults to top/left/right: screens inside the tab
   * navigator must not add a bottom inset, because the tab bar already consumes it —
   * that duplication was the dead band at the bottom of every tab.
   */
  edges?: readonly Edge[];
};

export function Screen({
  children,
  scroll = true,
  padded = true,
  header,
  footer,
  background = colors.surface,
  style,
  contentStyle,
  edges = ['top', 'left', 'right'],
}: Props) {
  const body = padded ? { paddingHorizontal: space.lg } : undefined;

  return (
    <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: background }, style]}>
      {header}
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            { paddingBottom: space.lg },
            body,
            contentStyle,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, body, contentStyle]}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
}
