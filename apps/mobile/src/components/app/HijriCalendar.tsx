import { StyleSheet, View } from 'react-native';
import { colors, fonts, radius, space } from '@/design/tokens';
import { GoldRule, Sheet, Text } from '@/components/ui';

/**
 * Demo calendar. Hijri↔Gregorian mapping is a fixed 1:1 placeholder so the layout
 * can be judged; at launch this comes from a real conversion source.
 */
const HIJRI_MONTH = 'Jumādá al-Ākhirah';
const HIJRI_YEAR = '1448';
const GREGORIAN_LABEL = 'December 2026';
const DAYS_IN_MONTH = 30;
const TODAY_HIJRI_DAY = 13;
/** Monday-first, and this month happens to start on a Monday. */
const LEADING_BLANKS = 0;
const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

type Props = {
  visible: boolean;
  onClose: () => void;
};

export function HijriCalendar({ visible, onClose }: Props) {
  const cells = Array.from({ length: LEADING_BLANKS + DAYS_IN_MONTH }, (_, index) => {
    if (index < LEADING_BLANKS) return null;
    const hijriDay = index - LEADING_BLANKS + 1;
    const weekday = index % 7;
    return {
      hijriDay,
      gregorianDay: Math.min(hijriDay, 31),
      isToday: hijriDay === TODAY_HIJRI_DAY,
      isFriday: weekday === 4,
    };
  });

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={`${HIJRI_MONTH} ${HIJRI_YEAR}`}
      subtitle={`${GREGORIAN_LABEL} (Gregorian)`}
    >
      <View style={styles.grid}>
        {DOW.map((day, index) => (
          <View key={`dow-${index}`} style={styles.cell}>
            <Text variant="chip" color={colors.locked} style={styles.dow}>
              {day}
            </Text>
          </View>
        ))}

        {cells.map((cell, index) =>
          cell ? (
            <View
              key={`day-${cell.hijriDay}`}
              style={[styles.cell, cell.isToday && styles.today]}
              accessible
              accessibilityLabel={`${cell.hijriDay} ${HIJRI_MONTH}, ${cell.gregorianDay} December${
                cell.isToday ? ', today' : ''
              }`}
            >
              <Text
                style={[
                  styles.hijriDay,
                  cell.isFriday && styles.friday,
                  cell.isToday && styles.todayDay,
                ]}
              >
                {cell.hijriDay}
              </Text>
              <Text style={styles.gregorianDay}>({cell.gregorianDay})</Text>
            </View>
          ) : (
            <View key={`blank-${index}`} style={styles.cell} />
          ),
        )}
      </View>

      <GoldRule width={48} style={styles.rule} />

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.pista }]} />
          <Text variant="meta">Today</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text variant="meta">Friday</Text>
        </View>
        <Text variant="meta" style={styles.hint}>
          Hijri day, Gregorian in brackets
        </Text>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    borderRadius: radius.sm,
    minHeight: 42,
  },
  dow: { fontSize: 8 },
  hijriDay: {
    fontFamily: fonts.serif,
    fontSize: 13,
    color: colors.ink,
    lineHeight: 16,
  },
  gregorianDay: {
    fontFamily: fonts.sans,
    fontSize: 8.5,
    color: colors.locked,
    lineHeight: 11,
  },
  today: { backgroundColor: colors.pista },
  todayDay: { fontWeight: '700' },
  friday: { color: colors.primary },
  rule: { alignSelf: 'center', marginTop: space.lg },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.md,
    flexWrap: 'wrap',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  hint: { flexBasis: '100%', marginTop: 2 },
});
