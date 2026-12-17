import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, fonts, space } from '@/design/tokens';
import { Text } from '@/components/ui';
import { HijriCalendar } from './HijriCalendar';

const HIJRI_DATE_LABEL = '1 Jumādá II 1448';

type Props = {
  /** Left-hand text: the salaam on Home, a section title elsewhere. */
  text: string;
  textColor?: string;
  /** Small italic note beside the title, e.g. "42 days left". */
  hint?: string;
};

/**
 * Frozen header for every tab — one line, identical height everywhere.
 *
 * The mosque name deliberately lives in the "Your mosque" card, not here, so the
 * header carries only what changes per tab. Separation from the content is a short
 * gradient rather than a shadow or border: no edge, so nothing reads as a block.
 */
export function StickyHeader({ text, textColor = colors.ink, hint }: Props) {
  const [calendarOpen, setCalendarOpen] = useState(false);

  return (
    <>
      <View style={styles.wrap}>
        <View style={styles.header}>
          <View style={styles.left}>
            <Text
              style={[styles.text, { color: textColor }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {text}
            </Text>
            {hint ? (
              <Text style={styles.hint} numberOfLines={1}>
                {hint}
              </Text>
            ) : null}
          </View>

          <Pressable
            onPress={() => setCalendarOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Hijri date ${HIJRI_DATE_LABEL}. Open calendar.`}
            hitSlop={8}
            style={({ pressed }) => [styles.datePill, pressed && styles.pressed]}
          >
            <Ionicons name="calendar-outline" size={11} color={colors.goldText} />
            <Text variant="chip" color={colors.goldText} style={styles.dateText} numberOfLines={1}>
              {HIJRI_DATE_LABEL}
            </Text>
            <Ionicons name="chevron-down" size={9} color={colors.goldText} />
          </Pressable>
        </View>

        <LinearGradient
          colors={[colors.surface, 'rgba(250,251,244,0)']}
          style={styles.fade}
          pointerEvents="none"
        />
      </View>

      <HijriCalendar visible={calendarOpen} onClose={() => setCalendarOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.surface, zIndex: 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingTop: space.xs + 2,
    paddingBottom: space.sm,
    minHeight: 40,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    flexShrink: 1,
  },
  text: {
    fontFamily: fonts.serif,
    fontSize: 15.5,
    lineHeight: 20,
    letterSpacing: 0.1,
    flexShrink: 1,
  },
  hint: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    fontSize: 10.5,
    color: colors.muted,
    letterSpacing: 0.1,
    flexShrink: 0,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.goldWash,
    borderWidth: 1,
    borderColor: '#E5D5A8',
    borderRadius: 999,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    flexShrink: 0,
  },
  dateText: { fontSize: 8 },
  pressed: { opacity: 0.7 },
  fade: { height: 14, marginBottom: -14 },
});
