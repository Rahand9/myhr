// Welcome 1–3: the first-launch splash (not part of either task).
// 3D pictures from Figma on top, the title and text, then a white panel with dots and buttons.
import { router } from 'expo-router';
import Head from 'expo-router/head';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { Button } from '@/components/Button';
import { useFrame } from '@/components/DeviceFrame';
import { Icon } from '@/components/Icon';
import { ScreenTitle, T } from '@/components/T';
import { colors, FRAME, fonts, shadow } from '@/constants/theme';
import { WELCOME } from '@/data/myhr';
import { goBackTo } from '@/lib/nav';

export function Welcome({ n }: { n: 1 | 2 | 3 }) {
  const f = useFrame();
  const w = WELCOME[n - 1];
  const dx = (f.width - FRAME.width) / 2; // keep the pictures centred on wider phones
  const y = (top: number) => f.top + top - FRAME.statusBar; // Figma y → screen y
  const panelHeight = 176 + f.bottomPad + 4; // 210 on the Figma frame

  return (
    <View style={styles.root}>
      <Head>
        <title>{`Welcome ${n} of 3 · MyHR`}</title>
      </Head>
      {/* No Skip on the last page (as in Figma): Get started does the same. */}
      {n < 3 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip"
          onPress={() => router.navigate('/home')}
          style={[styles.skipTap, { top: y(50) }]}>
          {({ pressed }) => (
            <View style={[styles.skip, pressed && { backgroundColor: colors.surface }]}>
              <T v="smallStrong" color={colors.text2}>
                Skip
              </T>
            </View>
          )}
        </Pressable>
      ) : null}

      {/* soft green shadow under the picture (a blurred ellipse in Figma) */}
      <Svg width={230} height={44} style={[styles.abs, { left: 80 + dx, top: y(431) }]} aria-hidden>
        <Defs>
          <RadialGradient id="ws" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={colors.primary} stopOpacity={0.11} />
            <Stop offset="0.6" stopColor={colors.primary} stopOpacity={0.09} />
            <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={115} cy={22} rx={115} ry={22} fill="url(#ws)" />
      </Svg>

      {w.art.map(([src, x, top, size], i) => (
        <Image
          key={i}
          source={src}
          style={[styles.abs, { left: x + dx, top: y(top), width: size, height: size }]}
          accessible={false}
          aria-hidden
        />
      ))}

      <ScreenTitle style={[styles.title, { top: y(500) }]}>{w.title}</ScreenTitle>
      <T v="body" color={colors.text2} style={[styles.body, { top: y(546) }]}>
        {w.body}
      </T>

      <View style={[styles.panel, { height: panelHeight }]}>
        <View style={styles.dots} accessible accessibilityLabel={`Page ${n} of 3`}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={[styles.dot, i === n && styles.dotOn]} />
          ))}
        </View>
        <View style={styles.controls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            aria-disabled={n === 1}
            disabled={n === 1}
            onPress={() => goBackTo(n === 2 ? '/' : '/welcome/2')}
            style={({ pressed }) => [styles.back, pressed && { backgroundColor: colors.line }]}>
            <Icon name="chevron-left" size={20} color={n === 1 ? colors.disabledIcon : colors.ink} />
          </Pressable>
          <Button
            label={n < 3 ? 'Continue' : 'Get started'}
            style={styles.flex}
            onPress={() => (n < 3 ? router.push(n === 1 ? '/welcome/2' : '/welcome/3') : router.navigate('/home'))}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  abs: { position: 'absolute' },
  // the tap area is 44 px high, the pill inside is drawn at 32 px as in Figma
  skipTap: { position: 'absolute', right: 16, height: 44, justifyContent: 'center', zIndex: 3 },
  skip: {
    height: 32,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: colors.white,
    boxShadow: shadow.card,
  },
  title: {
    position: 'absolute',
    left: 20,
    width: 350,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  body: { position: 'absolute', left: 20, width: 340 },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 26,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, height: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotOn: { width: 20, backgroundColor: colors.primary },
  controls: { flexDirection: 'row', gap: 12, marginTop: 24, marginLeft: 20, marginRight: 12 },
  back: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, width: undefined },
});
