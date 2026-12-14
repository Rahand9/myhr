// Moving keyboard and screen-reader focus on the web.
// When a screen opens, its main heading takes focus, so a screen-reader user hears where they are
// and Tab starts from the top of the new screen. On iOS and Android the screen reader already
// announces a new screen, so this only runs on the web.
import { useFocusEffect } from 'expo-router';
import { useCallback, type RefObject } from 'react';
import { Platform } from 'react-native';

const web = Platform.OS === 'web';

// Focus a host element (a DOM node on the web). `preventScroll` keeps the page where it is.
export function focusNode(node: unknown) {
  if (!web || !node) return;
  (node as HTMLElement).focus?.({ preventScroll: true });
}

// Focus `ref` each time this screen comes to the front.
export function useFocusOnOpen(ref: RefObject<unknown>) {
  useFocusEffect(
    useCallback(() => {
      if (!web) return;
      const t = setTimeout(() => focusNode(ref.current), 0);
      return () => clearTimeout(t);
    }, [ref]),
  );
}

// Web-only props: the screen's one level-1 heading, focusable by script but not a Tab stop.
export const h1Props = web ? ({ 'aria-level': 1, tabIndex: -1 } as object) : {};
// Web-only props: a lower heading inside the screen (react-native-web reads `aria-level`).
export const headingLevel = (level: 2 | 3) => (web ? ({ 'aria-level': level } as object) : {});
