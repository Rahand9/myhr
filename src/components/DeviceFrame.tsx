// The phone frame. On a wide browser window the app sits in a centred 390 × 844 phone
// (scaled down to fit short projector screens) with a drawn status bar and home indicator,
// like the plain-web version. On a phone (web or native) the app fills the screen and
// uses the safe-area insets instead.
import { createContext, use, useEffect, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Rect } from 'react-native-svg';

import { Icon } from '@/components/Icon';
import { colors, FRAME, fonts } from '@/constants/theme';
import { isShot } from '@/lib/shot';

export type Frame = {
  framed: boolean; // drawn phone frame (wide web window)
  scale: number; // how much the frame is scaled down
  width: number; // screen width in layout points
  top: number; // top of the app content (under the status bar)
  bottomPad: number; // padding under the bottom bar button
  navBottom: number; // gap under the floating nav bar
};

const FrameCtx = createContext<Frame>({
  framed: false,
  scale: 1,
  width: FRAME.width,
  top: FRAME.statusBar,
  bottomPad: FRAME.bottomPad,
  navBottom: FRAME.navBottom,
});
export const useFrame = () => use(FrameCtx);

const WEB_CSS = `
:focus-visible { outline: 3px solid ${colors.primary} !important; outline-offset: 2px; }
:focus:not(:focus-visible) { outline: none; }
textarea:focus-visible, input:focus-visible { outline: none !important; }
[tabindex="-1"]:focus { outline: none !important; }
html, body { background: ${colors.page}; }
`;

export function DeviceFrame({ children }: { children: ReactNode }) {
  const win = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const web = Platform.OS === 'web';
  const shot = isShot();
  const framed = web && (shot || win.width > 500);

  // A visible keyboard focus ring on the web (buttons, chips, calendar days). Headings that
  // take focus when a screen opens (tabindex -1) get no ring: they are not controls.
  useEffect(() => {
    if (!web || typeof document === 'undefined') return;
    const el = document.createElement('style');
    el.textContent = WEB_CSS + (shot || !framed ? `html, body { background: ${colors.background}; }` : '');
    document.head.appendChild(el);
    return () => el.remove();
  }, [web, shot, framed]);

  if (!framed) {
    const frame: Frame = {
      framed: false,
      scale: 1,
      width: win.width,
      // Safe areas on the web come from the browser itself, so only a small margin there.
      top: web ? 12 : Math.max(insets.top, 12),
      bottomPad: web ? 16 : Math.max(insets.bottom - 4, 16),
      navBottom: web ? 12 : Math.max(insets.bottom - 8, 12),
    };
    return (
      <FrameCtx value={frame}>
        <View style={styles.fill}>{children}</View>
      </FrameCtx>
    );
  }

  const s = shot ? 1 : Math.min(1, (win.height - 64) / FRAME.height, (win.width - 48) / FRAME.width);
  const frame: Frame = {
    framed: true,
    scale: s,
    width: FRAME.width,
    top: FRAME.statusBar,
    bottomPad: FRAME.bottomPad,
    navBottom: FRAME.navBottom,
  };

  return (
    <FrameCtx value={frame}>
      <View style={[styles.stage, shot && styles.stageShot]}>
        <View style={{ width: FRAME.width * s, height: FRAME.height * s }}>
          <View style={[styles.device, shot && styles.deviceShot, { transform: [{ scale: s }] }]}>
            {children}
            <StatusBarArt />
            <View style={styles.homeIndicator} pointerEvents="none" aria-hidden />
          </View>
        </View>
        {shot ? null : <Text style={styles.caption}>MyHR · CSE304 final project · Rahand Kamiran</Text>}
      </View>
    </FrameCtx>
  );
}

// 9:41, signal, wifi and battery, drawn like the Figma status bar.
function StatusBarArt() {
  return (
    <View style={styles.statusBar} pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants">
      <Text style={styles.time}>9:41</Text>
      <View style={styles.sbIcons}>
        <Svg width={18} height={12} viewBox="0 0 18 12">
          <Rect x={0} y={8} width={3} height={4} rx={1} fill={colors.ink} />
          <Rect x={5} y={5} width={3} height={7} rx={1} fill={colors.ink} />
          <Rect x={10} y={2.5} width={3} height={9.5} rx={1} fill={colors.ink} />
          <Rect x={15} y={0} width={3} height={12} rx={1} fill={colors.ink} />
        </Svg>
        <Icon name="wifi" size={17} color={colors.ink} />
        <Svg width={27} height={13} viewBox="0 0 27 13">
          <Rect x={0.5} y={0.5} width={23} height={12} rx={3.5} fill="none" stroke={colors.ink} strokeOpacity={0.4} />
          <Rect x={2} y={2} width={20} height={9} rx={2} fill={colors.ink} />
          <Rect x={25} y={4} width={2} height={4} rx={1} fill={colors.ink} opacity={0.4} />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background, overflow: 'hidden' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: colors.page },
  stageShot: { alignItems: 'flex-start', justifyContent: 'flex-start', backgroundColor: colors.background },
  device: {
    width: FRAME.width,
    height: FRAME.height,
    transformOrigin: 'top left',
    overflow: 'hidden',
    backgroundColor: colors.background,
    borderRadius: 48,
    boxShadow: `0px 0px 0px 10px ${colors.frame}, 0px 30px 70px 0px rgba(20, 22, 26, 0.25)`,
  },
  deviceShot: { borderRadius: 0, boxShadow: 'none' },
  caption: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: FRAME.statusBar,
    zIndex: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 46,
    paddingRight: 24,
  },
  time: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink, marginTop: 2 },
  sbIcons: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  homeIndicator: {
    position: 'absolute',
    left: 128,
    bottom: 8,
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.ink,
    zIndex: 60,
  },
});
