// Ask HR sheet: slides up over the Deduction screen with the facts already filled in.
// It is a plain overlay (not a Modal), so it stays inside the phone frame on the web.
// Closes with ✕, a tap on the dim background, Escape on the web, Back on Android,
// or a drag down of more than 90 px. While it is open, Tab stays inside it (web).
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, BackHandler, Easing, PanResponder, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { useFrame } from '@/components/DeviceFrame';
import { Field } from '@/components/Field';
import { Icon } from '@/components/Icon';
import { T } from '@/components/T';
import { colors, motion, outline, radius, shadow } from '@/constants/theme';
import { REASONS } from '@/data/myhr';
import { nbsp } from '@/lib/calendar';
import { useKeyboardHeight } from '@/lib/useKeyboard';
import { useStore } from '@/store/myhr';

const native = Platform.OS !== 'web';
const [s1, s2, s3, s4] = motion.sheetEase;
const [e1, e2, e3, e4] = motion.easeInOut;
const DRAG_CLOSE = 90;

export function AskHrSheet({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: () => void }) {
  const f = useFrame();
  const kb = useKeyboardHeight();
  const { reasons, toggleReason, hrMessage, setHrMessage } = useStore();
  const [mounted, setMounted] = useState(open);
  const height = useRef(700);
  const y = useState(() => new Animated.Value(700))[0];
  const scrim = useState(() => new Animated.Value(0))[0];
  const closeBtn = useRef<ComponentRef<typeof Pressable>>(null);
  const sheet = useRef<ComponentRef<typeof View>>(null);
  // Taps on the dim background only count once the sheet has finished opening, so the second
  // click of a double click on "Ask HR about this" doesn't close it again straight away.
  const scrimReadyAt = useRef(0);

  // Open: slide up in 350 ms and fade the background in. Close: the reverse, then unmount.
  // Mount as soon as it opens; unmount after the closing slide (below).
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open) {
      scrimReadyAt.current = Date.now() + motion.sheet;
      y.setValue(height.current);
      Animated.parallel([
        Animated.timing(y, { toValue: 0, duration: motion.sheet, easing: Easing.bezier(s1, s2, s3, s4), useNativeDriver: native }),
        Animated.timing(scrim, { toValue: 1, duration: motion.scrim, easing: Easing.bezier(e1, e2, e3, e4), useNativeDriver: native }),
      ]).start();
      const t = setTimeout(() => closeBtn.current?.focus?.(), 360);
      return () => clearTimeout(t);
    }
    Animated.parallel([
      Animated.timing(y, { toValue: height.current, duration: motion.sheet, easing: Easing.bezier(s1, s2, s3, s4), useNativeDriver: native }),
      Animated.timing(scrim, { toValue: 0, duration: motion.scrim, easing: Easing.bezier(e1, e2, e3, e4), useNativeDriver: native }),
    ]).start(({ finished }) => finished && setMounted(false));
  }, [open, y, scrim]);

  // Web keys. Escape closes the sheet; Tab and Shift+Tab go round the sheet's own controls.
  // Listened for in the capture phase: react-native-web's text box stops the key event from
  // bubbling, so Escape typed in the message box never reached a normal listener.
  useEffect(() => {
    if (!open || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const root = sheet.current as unknown as HTMLElement | null;
      if (e.key !== 'Tab' || !root) return;
      const items = Array.from(root.querySelectorAll<HTMLElement>('[tabindex="0"], textarea, input, button')).filter(
        (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true',
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement as HTMLElement | null;
      const inside = !!at && root.contains(at);
      if (e.shiftKey && (!inside || at === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || at === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  // The Android Back button closes the sheet first, before leaving the screen.
  useEffect(() => {
    if (!open || Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [open, onClose]);

  // Drag the handle or the title down to close (more than 90 px).
  const scale = f.scale;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy / scale)),
        onPanResponderRelease: (_, g) => {
          if (g.dy / scale > DRAG_CLOSE) onClose();
          else Animated.timing(y, { toValue: 0, duration: 200, useNativeDriver: native }).start();
        },
        onPanResponderTerminate: () => Animated.timing(y, { toValue: 0, duration: 200, useNativeDriver: native }).start(),
      }),
    [y, scale, onClose],
  );

  if (!mounted) return null;
  const empty = hrMessage.trim() === '';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[styles.scrim, { opacity: scrim }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => Date.now() >= scrimReadyAt.current && onClose()}
          accessible={false}
          importantForAccessibility="no"
        />
      </Animated.View>
      <Animated.View
        ref={sheet}
        role="dialog"
        aria-modal
        aria-label="Ask HR about this deduction"
        accessibilityViewIsModal
        onLayout={(e) => (height.current = e.nativeEvent.layout.height + 40)}
        style={[styles.sheet, { bottom: kb, paddingBottom: f.bottomPad + 4, transform: [{ translateY: y }] }]}>
        <View {...pan.panHandlers} style={styles.dragZone}>
          <View style={styles.handleZone} aria-hidden>
            <View style={styles.handle} />
          </View>
          <View style={styles.head}>
            {/* not selectable, so a drag that starts on the title moves the sheet instead of selecting text */}
            <T v="heading" level={2} selectable={false} style={styles.flex}>
              Ask HR about this deduction
            </T>
            <Pressable
              ref={closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={({ pressed }) => [styles.close, pressed && { backgroundColor: colors.line }]}>
              <Icon name="x" size={18} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        <View style={styles.attached}>
          <Icon name="file-text" size={18} color={colors.text2} />
          <T v="small" color={colors.text2} style={styles.flex}>
            Added for you: October payslip · {nbsp('Mon 5 Oct')} and {nbsp('Wed 14 Oct')} · {nbsp('−50,000 IQD')}
          </T>
        </View>

        <T v="smallStrong" style={styles.full}>
          What happened? (tap all that apply)
        </T>
        <View style={styles.reasons}>
          {REASONS.map((r) => {
            const on = reasons[r.key];
            return (
              <Pressable
                key={r.key}
                accessibilityRole="checkbox"
                aria-checked={on}
                accessibilityLabel={r.label}
                onPress={() => toggleReason(r.key)}
                style={[styles.reason, on ? styles.reasonOn : styles.reasonOff]}>
                {on ? (
                  <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
                    <Path d="M3 7.2l2.6 2.6L11 4.4" stroke={colors.white} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                ) : null}
                <T v="smallStrong" color={on ? colors.white : colors.ink}>
                  {r.label}
                </T>
              </Pressable>
            );
          })}
        </View>

        <Field label="Your message" value={hrMessage} onChangeText={setHrMessage} maxLength={300} height={66} />

        {/* Same line, so the sheet doesn't jump: says why Send is off, or when HR replies. */}
        <View style={styles.replyTime} aria-live="polite">
          <Icon name={empty ? 'circle-alert' : 'clock'} size={16} color={empty ? colors.errorText : colors.muted} />
          <T v={empty ? 'smallStrong' : 'small'} color={empty ? colors.errorText : colors.muted}>
            {empty ? 'Enter a message to enable sending.' : 'HR usually replies within 1–3 working days.'}
          </T>
        </View>

        <Button label="Send to HR" disabled={empty} onPress={onSend} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, zIndex: 30, backgroundColor: 'rgba(20, 22, 26, 0.45)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 31,
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    boxShadow: shadow.sheet,
    paddingTop: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 16,
  },
  dragZone: { width: '100%', gap: 16 },
  handleZone: { width: '100%', alignItems: 'center' },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line },
  head: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  // 44 × 44; the -4 margins keep the title row as tall as before.
  close: {
    width: 44,
    height: 44,
    marginVertical: -4,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attached: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  full: { width: '100%' },
  reasons: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reason: { minHeight: 44, paddingHorizontal: 14, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 6 },
  reasonOn: { backgroundColor: colors.primary },
  reasonOff: { backgroundColor: colors.white, boxShadow: outline(colors.border) },
  replyTime: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
});
