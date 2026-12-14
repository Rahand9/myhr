// November 2026 calendar. Every day answers a tap: past days and weekends show an error
// message below, work days pick the first and last day off.
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';

import { useFrame } from '@/components/DeviceFrame';
import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { colors, fonts, MIN_TAP, motion, outline, radius, shadow } from '@/constants/theme';
import { DAYS_IN_MONTH, TODAY } from '@/data/myhr';
import { dayA11yLabel, inRange, isWeekend, type Picks, type Summary } from '@/lib/calendar';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const native = Platform.OS !== 'web';

export function Calendar({ picks, onTap }: { picks: Picks; onTap: (d: number) => void }) {
  const f = useFrame();
  // Day cells are always 44 × 44 (tap target). On a narrower phone the gap between them
  // shrinks instead: 5 px on the 390 Figma frame, 0 on a 360 phone.
  const cell = MIN_TAP;
  const gap = Math.max(0, Math.min(5, Math.floor((f.width - 32 - 20 - 7 * cell) / 6)));
  const days = Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1);
  const rows: (number | null)[][] = [];
  for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7));

  return (
    <View style={styles.calendar}>
      <View style={styles.month}>
        <T v="heading" level={3}>
          November 2026
        </T>
        <View style={styles.legend}>
          <View style={styles.legendBox} />
          <T v="caption" color={colors.muted}>
            Weekend
          </T>
        </View>
      </View>
      <View style={styles.grid}>
        <View style={[styles.row, { gap }]} aria-hidden importantForAccessibility="no-hide-descendants">
          {WEEKDAYS.map((d, i) => (
            <T key={i} v="caption" color={colors.muted} style={[styles.wd, { width: cell }]}>
              {d}
            </T>
          ))}
        </View>
        {rows.map((row, r) => (
          <View key={r} style={[styles.row, { gap }]}>
            {row.map((d) => d && <Day key={d} d={d} picks={picks} size={cell} onTap={onTap} />)}
          </View>
        ))}
      </View>
    </View>
  );
}

function Day({ d, picks, size, onTap }: { d: number; picks: Picks; size: number; onTap: (d: number) => void }) {
  const past = d < TODAY;
  const today = d === TODAY;
  const weekend = isWeekend(d);
  const selected = inRange(picks, d);
  const error = picks.error?.day === d;

  let bg: string = 'transparent';
  let color: string = colors.ink;
  let ring: string | undefined;
  let ringWidth = 1.5;
  if (past) color = colors.muted;
  if (today) {
    ring = colors.primary;
    color = colors.primary;
  }
  if (weekend) {
    bg = colors.line;
    color = colors.text2;
    ring = colors.border;
    ringWidth = 1;
  }
  if (selected) {
    bg = colors.primary;
    color = colors.white;
    ring = undefined;
  }
  if (error) {
    bg = colors.errorSoft;
    color = colors.errorText;
    ring = colors.error;
    ringWidth = 1.5;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dayA11yLabel(picks, d)}
      aria-selected={selected}
      onPress={() => onTap(d)}
      style={({ pressed }) => [
        styles.day,
        { width: size, height: size, backgroundColor: bg, boxShadow: ring ? outline(ring, ringWidth) : 'none' },
        pressed && styles.dayPressed,
      ]}>
      <T v="body" color={color} style={selected && { fontFamily: fonts.semibold }}>
        {d}
      </T>
    </Pressable>
  );
}

// The message under the calendar. A wrong day shakes it; a good pick pops it in.
export function CalendarSummary({ s, animKey }: { s: Summary; animKey: number }) {
  const x = useState(() => new Animated.Value(0))[0];
  const pop = useState(() => new Animated.Value(1))[0];
  const isError = s.kind === 'error';

  useEffect(() => {
    if (animKey === 0) return;
    const [a, b, c, d] = motion.easeInOut;
    const ease = Easing.bezier(a, b, c, d);
    if (isError) {
      x.setValue(0);
      Animated.sequence([
        Animated.timing(x, { toValue: -5, duration: 80, easing: ease, useNativeDriver: native }),
        Animated.timing(x, { toValue: 5, duration: 160, easing: ease, useNativeDriver: native }),
        Animated.timing(x, { toValue: 0, duration: 80, easing: ease, useNativeDriver: native }),
      ]).start();
    } else {
      pop.setValue(0);
      Animated.timing(pop, { toValue: 1, duration: 260, easing: ease, useNativeDriver: native }).start();
    }
  }, [animKey, isError, x, pop]);

  const anim = {
    opacity: pop,
    transform: [{ translateX: x }, { translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
  };

  if (s.kind === 'error') {
    return (
      <Animated.View style={[styles.summary, styles.error, anim]} accessibilityRole="alert" accessibilityLiveRegion="assertive">
        <Icon name="circle-alert" size={20} color={colors.error} style={styles.sIcon} />
        <View style={styles.msg}>
          <T v="smallStrong" color={colors.errorText}>
            {s.head}
          </T>
          <T v="small" color={colors.errorText}>
            {s.body}
          </T>
        </View>
      </Animated.View>
    );
  }
  if (s.kind === 'range') {
    return (
      <Animated.View style={[styles.summary, styles.range, anim]} accessibilityLiveRegion="polite">
        <T v="heading" color={colors.primary}>
          {s.head}
        </T>
        <T v="body" color={colors.text2}>
          {s.body}
        </T>
        <T v="small" color={colors.text2}>
          {s.small}
        </T>
      </Animated.View>
    );
  }
  return (
    <Animated.View style={[styles.summary, styles.plain, anim]} accessibilityLiveRegion="polite">
      <Icon name={s.kind === 'first' ? 'calendar-days' : 'info'} size={20} color={colors.text2} style={styles.sIcon} />
      <T v="body" color={colors.text2} style={styles.flex}>
        {s.body}
      </T>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  calendar: {
    borderRadius: radius.card,
    backgroundColor: colors.white,
    boxShadow: shadow.card,
    paddingVertical: 14,
    paddingHorizontal: 10,
    gap: 8,
  },
  month: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 6 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendBox: { width: 12, height: 12, borderRadius: 3, backgroundColor: colors.line, boxShadow: outline(colors.border) },
  grid: { gap: 8 },
  row: { flexDirection: 'row' },
  wd: { textAlign: 'center' },
  day: { borderRadius: radius.day, alignItems: 'center', justifyContent: 'center' },
  dayPressed: { transform: [{ scale: 0.92 }] },
  summary: { borderRadius: radius.note, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  plain: { backgroundColor: colors.white, boxShadow: outline(colors.line) },
  range: { backgroundColor: colors.primarySoft, flexDirection: 'column', gap: 4, paddingHorizontal: 16 },
  error: { backgroundColor: colors.errorSoft },
  sIcon: { marginTop: 1 },
  msg: { flex: 1, gap: 2 },
  flex: { flex: 1 },
});
