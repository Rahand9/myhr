// 06 My payslips: 2026 list, and the 2025 empty state on the same screen.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { useFrame } from '@/components/DeviceFrame';
import { Halo } from '@/components/Feedback';
import { Art, Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { TopBar } from '@/components/TopBar';
import { colors, motion, outline, radius, shadow } from '@/constants/theme';
import { BUBBLES } from '@/data/art';
import { MONTHS_2026 } from '@/data/myhr';
import { useStore } from '@/store/myhr';

export default function Payslips() {
  const { year, setYear } = useStore();
  const is2025 = year === 2025;

  return (
    <Screen title="My payslips" header={<TopBar title="My payslips" back="/home" />} withNav contentStyle={styles.stack}>
      <T v="body" color={colors.text2}>
        Net pay each month, newest first.
      </T>
      <YearSwitch is2025={is2025} onPick={setYear} />
      {is2025 ? (
        <View style={styles.empty}>
          <Halo size={88}>
            <Icon name="inbox" size={38} color={colors.primary} />
          </Halo>
          <T v="heading" level={2} style={styles.center}>
            No payslips in 2025
          </T>
          <T v="body" color={colors.text2} style={[styles.center, { width: 300 }]}>
            You joined in June 2026, so your first payslip is from June 2026.
          </T>
          <Button label="See 2026 payslips" variant="secondary" style={{ width: 300 }} onPress={() => setYear(2026)} />
        </View>
      ) : (
        <View>
          {MONTHS_2026.map((m, i) =>
            i === 0 ? (
              <Pressable
                key={m.month}
                accessibilityRole="button"
                accessibilityLabel={`${m.month}, ${m.amount}, lower than usual`}
                onPress={() => router.push('/payslips/october')}
                style={({ pressed }) => [styles.month, styles.monthCard, pressed && { transform: [{ scale: 0.98 }] }]}>
                <Art xml={BUBBLES.month} size={40} />
                <View style={styles.monthText}>
                  <T v="bodyStrong">{m.month}</T>
                  <Chip label="Lower than usual" />
                </View>
                <T v="bodyStrong" style={styles.amount}>
                  {m.amount}
                </T>
                <Icon name="chevron-right" size={18} color={colors.muted} />
              </Pressable>
            ) : (
              <View key={m.month} style={styles.month} accessible accessibilityLabel={`${m.month}, ${m.amount}`}>
                <Art xml={BUBBLES.month} size={40} />
                <View style={styles.monthText}>
                  <T v="bodyStrong">{m.month}</T>
                </View>
                <T v="bodyStrong" style={styles.amount}>
                  {m.amount}
                </T>
                <View style={styles.chev} />
              </View>
            ),
          )}
        </View>
      )}
    </Screen>
  );
}

// The 2026 / 2025 switch: the white pill slides under the picked year.
function YearSwitch({ is2025, onPick }: { is2025: boolean; onPick: (y: 2025 | 2026) => void }) {
  const f = useFrame();
  const pillW = (f.width - 32 - 12) / 2; // 173 on the Figma frame
  const x = useState(() => new Animated.Value(is2025 ? 1 : 0))[0];
  useEffect(() => {
    const [a, b, c, d] = motion.easeInOut;
    Animated.timing(x, {
      toValue: is2025 ? 1 : 0,
      duration: 250,
      easing: Easing.bezier(a, b, c, d),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [is2025, x]);

  return (
    <View style={styles.segmented} accessibilityRole="radiogroup" aria-label="Year">
      <Animated.View
        style={[
          styles.pillBg,
          { width: pillW, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, pillW + 4] }) }] },
        ]}
      />
      {([2026, 2025] as const).map((y) => {
        const on = (y === 2025) === is2025;
        return (
          <Pressable
            key={y}
            accessibilityRole="radio"
            aria-checked={on}
            accessibilityLabel={`${y}`}
            onPress={() => onPick(y)}
            style={styles.segment}>
            <T v="bodyStrong" color={on ? colors.ink : colors.text2}>
              {y}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  center: { textAlign: 'center' },
  // Each year is a full-height 44 px target; the white pill is drawn 4 px inside.
  segmented: {
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surface,
    boxShadow: outline(colors.border),
    flexDirection: 'row',
    paddingHorizontal: 4,
  },
  pillBg: { position: 'absolute', top: 4, left: 4, height: 36, borderRadius: 11, backgroundColor: colors.white, boxShadow: shadow.card },
  segment: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  month: { height: 72, borderRadius: radius.row, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 16, paddingRight: 12 },
  monthCard: { backgroundColor: colors.white, boxShadow: shadow.card },
  monthText: { flex: 1, gap: 4 },
  amount: { width: 90, textAlign: 'right' },
  chev: { width: 18, height: 18 },
  empty: {
    borderRadius: radius.card,
    backgroundColor: colors.white,
    paddingVertical: 36,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 12,
  },
});
