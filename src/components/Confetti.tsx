// Confetti: about 70 paper pieces in the brand colours fall for about 1.5 s, once, only on the
// two success screens. It never blocks a tap, and people who turn on "reduce motion" don't see it.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { useFrame } from '@/components/DeviceFrame';
import { colors } from '@/constants/theme';

const COLORS = [colors.primary, colors.sun, colors.sunStrong, colors.sky, colors.primarySoft, '#2FB592'];
const native = Platform.OS !== 'web';

type Piece = { w: number; h: number; color: string; x0: number; xm: number; x1: number; yPeak: number; y1: number; r: number; dur: number; t: Animated.Value };

function makePieces(width: number): Piece[] {
  return Array.from({ length: 70 }, (_, i) => {
    const x0 = width / 2 + (Math.random() - 0.5) * 60;
    const x1 = x0 + (Math.random() - 0.5) * 360;
    return {
      w: 6 + Math.random() * 5,
      h: 9 + Math.random() * 6,
      color: COLORS[i % COLORS.length],
      x0,
      xm: (x0 + x1) / 2,
      x1,
      yPeak: 40 + Math.random() * 90,
      y1: 420 + Math.random() * 180,
      r: (Math.random() - 0.5) * 720,
      dur: 1100 + Math.random() * 500,
      t: new Animated.Value(0),
    };
  });
}

export function Confetti() {
  const { width } = useFrame();
  const [pieces, setPieces] = useState<Piece[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce || cancelled) return;
      timer = setTimeout(() => {
        const list = makePieces(width);
        setPieces(list);
        Animated.parallel(
          list.map((p) =>
            Animated.timing(p.t, {
              toValue: 1,
              duration: p.dur,
              easing: Easing.bezier(0.2, 0.6, 0.4, 1),
              useNativeDriver: native,
            }),
          ),
        ).start(() => !cancelled && setPieces(null));
      }, 250);
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // Once per visit of the success screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!pieces) return null;
  return (
    <View style={styles.layer} pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants">
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.piece,
            {
              width: p.w,
              height: p.h,
              backgroundColor: p.color,
              opacity: p.t.interpolate({ inputRange: [0, 0.3, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateX: p.t.interpolate({ inputRange: [0, 0.3, 1], outputRange: [p.x0, p.xm, p.x1] }) },
                { translateY: p.t.interpolate({ inputRange: [0, 0.3, 1], outputRange: [160, p.yPeak, p.y1] }) },
                { rotate: p.t.interpolate({ inputRange: [0, 0.3, 1], outputRange: ['0deg', `${p.r / 2}deg`, `${p.r}deg`] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, zIndex: 20, overflow: 'hidden' },
  piece: { position: 'absolute', left: 0, top: 0, borderRadius: 2 },
});
