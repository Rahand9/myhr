// The frame every screen sits in: a browser-tab title, an optional top bar, a scrolling
// content area, and an optional white bottom bar (Next, Send, Done) or room for the nav bar.
import { useIsFocused } from 'expo-router';
import Head from 'expo-router/head';
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View, type ScrollViewInstance, type StyleProp, type ViewStyle } from 'react-native';

import { useFrame } from '@/components/DeviceFrame';
import { colors, FRAME, shadow } from '@/constants/theme';
import { useKeyboardHeight } from '@/lib/useKeyboard';

export function Screen({
  title,
  header,
  children,
  bottom,
  bottomButtons = 1,
  withNav = false,
  contentTop = 68,
  contentStyle,
  overlay,
  behindSheet = false,
}: {
  title: string; // browser-tab title on the web
  header?: ReactNode;
  children: ReactNode;
  bottom?: ReactNode; // buttons in the white bottom bar
  bottomButtons?: 1 | 2; // 2 = Done + "Ask HR about this" (150 px bar)
  withNav?: boolean; // leave room for the floating nav bar
  contentTop?: number; // where the content starts, below the status bar
  contentStyle?: StyleProp<ViewStyle>;
  overlay?: ReactNode; // the Ask HR sheet, confetti
  behindSheet?: boolean; // the Ask HR sheet is open: the screen under it can't be reached
}) {
  const f = useFrame();
  const focused = useIsFocused();
  const kb = useKeyboardHeight();
  const scroll = useRef<ScrollViewInstance>(null);
  const behind = useRef<ComponentRef<typeof View>>(null);

  const barHeight = bottom ? 12 + 52 * bottomButtons + 4 * (bottomButtons - 1) + f.bottomPad : 0;
  const reserved = withNav ? f.navBottom + FRAME.navHeight : barHeight;

  // Keep a focused text box (the note for Dilshad) above the keyboard.
  useEffect(() => {
    if (kb > 0) setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  }, [kb]);

  // While the sheet is open, Tab and screen readers must not reach Back, Done or the text
  // under it. On the web the screen content becomes `inert` (react-native-web does not pass
  // the attribute through, so it is set on the element itself).
  useEffect(() => {
    if (Platform.OS !== 'web' || !behind.current) return;
    (behind.current as unknown as HTMLElement).inert = behindSheet;
  }, [behindSheet]);

  return (
    <View style={styles.root}>
      {/* Only the screen on top sets the title: screens further down the stack stay mounted. */}
      {focused ? (
        <Head>
          <title>{`${title} · MyHR`}</title>
        </Head>
      ) : null}
      <View
        ref={behind}
        style={StyleSheet.absoluteFill}
        pointerEvents="box-none"
        importantForAccessibility={behindSheet ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={behindSheet}>
        {header}
        <ScrollView
          ref={scroll}
          style={[styles.scroll, { top: f.top + contentTop, bottom: Math.max(reserved, kb) }]}
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {bottom ? <View style={[styles.bottomBar, { paddingBottom: f.bottomPad }]}>{bottom}</View> : null}
      </View>
      {overlay ? (
        <View style={styles.overlay} pointerEvents="box-none">
          {overlay}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { position: 'absolute', left: 0, right: 0 },
  overlay: { ...StyleSheet.absoluteFill, zIndex: 30 },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 6,
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    boxShadow: shadow.bottom,
    paddingTop: 12,
    paddingHorizontal: 16,
    gap: 4,
  },
});
