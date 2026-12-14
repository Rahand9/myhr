// 01 Home: greeting, days of leave left, the "Plan your time off" card, two gauges and the latest payslip.
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Chip } from '@/components/Chip';
import { Gauge } from '@/components/Gauge';
import { Art, Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { ScreenTitle, T } from '@/components/T';
import { colors, fonts, outline, shadow, type } from '@/constants/theme';
import { AVATAR, BUBBLES } from '@/data/art';
import { useStore } from '@/store/myhr';

export default function Home() {
  const { resetFinished } = useStore();
  // Back on Home after finishing a task: start the next try clean.
  useFocusEffect(
    useCallback(() => {
      resetFinished();
    }, [resetFinished]),
  );

  return (
    <Screen title="Home" withNav contentTop={9} contentStyle={styles.content}>
      <View style={styles.header}>
        <Art xml={AVATAR} size={44} />
        <View>
          <T v="small" color={colors.muted}>
            Good morning
          </T>
          <T v="heading">Karwan Aziz</T>
        </View>
      </View>

      <ScreenTitle style={styles.headline}>
        You have <Text style={{ color: colors.primary }}>14 days</Text>
        {'\n'}of leave left
      </ScreenTitle>

      <View style={styles.heroShadow}>
        <View style={styles.hero} accessibilityLabel="Plan your time off">
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" aria-hidden>
            <Defs>
              <LinearGradient id="hero" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={colors.mint} />
                <Stop offset="1" stopColor={colors.sky} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#hero)" />
          </Svg>
          <View style={styles.glow} aria-hidden />
          <View style={styles.calArt} aria-hidden importantForAccessibility="no-hide-descendants">
            <T v="overline" color={colors.primary}>
              Nov
            </T>
            <T v="display">15</T>
            <T v="caption" color={colors.muted}>
              Sun
            </T>
          </View>
          <View style={styles.heroChip}>
            <Icon name="clock" size={13} color={colors.primary} />
            <T v="caption">Annual leave · resets 1 Jan</T>
          </View>
          <Text style={styles.heroTitle}>Plan your time off</Text>
          <T v="small" color={colors.text2} style={styles.heroText}>
            Two taps, then Dilshad approves.
          </T>
          <View style={styles.pills}>
            <Pill label="Request leave" primary onPress={() => router.navigate('/leave')} />
            <Pill label="My payslips" onPress={() => router.navigate('/payslips')} />
          </View>
        </View>
      </View>

      <View style={styles.tiles}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="7 of 21 leave days used this year. Request leave"
          onPress={() => router.navigate('/leave')}
          style={({ pressed }) => [styles.tile, pressed && styles.pressed97]}>
          <Gauge fraction={7 / 21} color={colors.primary} icon="calendar-days" />
          <Text style={styles.big}>7 of 21</Text>
          <T v="small" color={colors.muted}>
            days used this year
          </T>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="20 days to payday, Tuesday 1 December. My payslips"
          onPress={() => router.navigate('/payslips')}
          style={({ pressed }) => [styles.tile, pressed && styles.pressed97]}>
          <Gauge fraction={1 / 3} color={colors.sunStrong} icon="wallet" />
          <Text style={styles.big}>20 days</Text>
          <T v="small" color={colors.muted}>
            to payday, Tue 1 Dec
          </T>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="October payslip, 857,500 IQD, 50,000 IQD less than September"
        onPress={() => router.push('/payslips/october')}
        style={({ pressed }) => [styles.latest, pressed && styles.pressed98]}>
        <Art xml={BUBBLES.payslip} size={44} />
        <View style={styles.latestText}>
          <T v="bodyStrong">October payslip · 857,500 IQD</T>
          <Chip label="50,000 IQD less than September" />
        </View>
        <Icon name="chevron-right" size={18} color={colors.muted} />
      </Pressable>
    </Screen>
  );
}

function Pill({ label, primary, onPress }: { label: string; primary?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: primary ? (pressed ? colors.primaryDark : colors.primary) : pressed ? colors.surface : colors.white },
        !primary && styles.pillOutline,
        pressed && { transform: [{ scale: 0.97 }] },
      ]}>
      <Text style={[styles.pillText, { color: primary ? colors.white : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 44 },
  headline: { marginTop: 22, fontFamily: fonts.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.64, color: colors.ink },
  heroShadow: { marginTop: 16, borderRadius: 26, boxShadow: shadow.hero },
  hero: { height: 236, borderRadius: 26, overflow: 'hidden' },
  glow: {
    position: 'absolute',
    left: 210,
    top: -20,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  calArt: {
    position: 'absolute',
    // Measured from the Figma PNG: 64 × 104 (the plain-web version had 78 × 112), same centre.
    left: 251,
    top: 38,
    width: 64,
    height: 104,
    borderRadius: 18,
    backgroundColor: colors.white,
    boxShadow: shadow.card,
    transform: [{ rotate: '8deg' }],
    alignItems: 'center',
    paddingVertical: 12,
    gap: 4,
  },
  heroChip: {
    position: 'absolute',
    left: 18,
    top: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  heroTitle: {
    position: 'absolute',
    left: 18,
    top: 56,
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 32,
    letterSpacing: -0.22,
    color: colors.ink,
  },
  heroText: { position: 'absolute', left: 18, top: 90, width: 190 },
  pills: { position: 'absolute', left: 18, top: 172, flexDirection: 'row', gap: 8 },
  pill: { height: 46, paddingHorizontal: 18, borderRadius: 23, justifyContent: 'center' },
  pillOutline: { boxShadow: outline(colors.border) },
  pillText: { fontFamily: fonts.semibold, fontSize: 13 },
  tiles: { marginTop: 16, flexDirection: 'row', gap: 14 },
  tile: {
    flex: 1,
    height: 172,
    borderRadius: 24,
    backgroundColor: colors.white,
    boxShadow: shadow.card,
    alignItems: 'center',
    gap: 4,
    paddingTop: 18,
  },
  big: { ...type.title, fontSize: 22, lineHeight: 32, letterSpacing: 0, color: colors.ink },
  latest: {
    marginTop: 14,
    height: 73,
    borderRadius: 20,
    backgroundColor: colors.white,
    boxShadow: shadow.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  latestText: { flex: 1, gap: 3 },
  pressed97: { transform: [{ scale: 0.97 }] },
  pressed98: { transform: [{ scale: 0.98 }] },
});
