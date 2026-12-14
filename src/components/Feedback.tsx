// Small animated pieces: the loading spinner, the success tick and the round halo behind them.
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, SvgXml } from 'react-native-svg';

import { colors, motion } from '@/constants/theme';
import { SPINNER } from '@/data/art';

const native = Platform.OS !== 'web';
const [a, b, c, d] = motion.easeInOut;
const ease = Easing.bezier(a, b, c, d);

export function Halo({ size, children }: { size: number; children: ReactNode }) {
  return <View style={[styles.halo, { width: size, height: size, borderRadius: size / 2 }]}>{children}</View>;
}

// Turns smoothly, forever (Figma had 3 steps).
export function Spinner() {
  const turn = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(turn, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: native }),
    );
    loop.start();
    return () => loop.stop();
  }, [turn]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={{ width: 48, height: 48, transform: [{ rotate }] }} aria-hidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={SPINNER} width={48} height={48} />
    </Animated.View>
  );
}

// Green circle pops in, then the tick is drawn on.
export function SuccessTick() {
  const pop = useState(() => new Animated.Value(0))[0];
  const draw = useState(() => new Animated.Value(40))[0];
  const [offset, setOffset] = useState(40);
  useEffect(() => {
    const id = draw.addListener(({ value }) => setOffset(value));
    Animated.parallel([
      Animated.timing(pop, { toValue: 1, duration: 500, easing: ease, useNativeDriver: native }),
      Animated.timing(draw, { toValue: 0, duration: 400, delay: 250, easing: ease, useNativeDriver: false }),
    ]).start();
    return () => draw.removeListener(id);
  }, [pop, draw]);
  const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  return (
    <View style={styles.tick} aria-hidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: pop, transform: [{ scale }] }]}>
        <Svg width={72} height={72} viewBox="0 0 72 72">
          <Circle cx={36} cy={36} r={36} fill={colors.primary} />
        </Svg>
      </Animated.View>
      <Svg width={72} height={72} viewBox="0 0 72 72" style={StyleSheet.absoluteFill}>
        <Path
          d="M24 37 l8 8 l16 -18"
          fill="none"
          stroke={colors.white}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="40"
          strokeDashoffset={offset}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  halo: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 72, height: 72 },
});
