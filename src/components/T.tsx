// Text in one of the Figma text styles (Display, Title, Heading, Body, Small, Caption, Overline…).
// `level` makes it a heading below the screen's main one (2 or 3); the main one is <ScreenTitle>.
import { useRef, type ComponentRef, type Ref } from 'react';
import { Text, type TextProps } from 'react-native';

import { colors, type, type TypeName } from '@/constants/theme';
import { h1Props, headingLevel, useFocusOnOpen } from '@/lib/focus';

type TProps = TextProps & { v?: TypeName; color?: string; level?: 2 | 3; ref?: Ref<ComponentRef<typeof Text>> };

export function T({ v = 'body', color = colors.ink, style, level, ...rest }: TProps) {
  const heading = level ? { accessibilityRole: 'header' as const, ...headingLevel(level) } : null;
  return <Text {...heading} {...rest} style={[type[v], { color }, style]} />;
}

// The screen's one level-1 heading. On the web it takes focus when the screen opens
// (no focus ring: it is not a control, see DeviceFrame).
export function ScreenTitle(props: Omit<TProps, 'level' | 'ref'>) {
  const ref = useRef<ComponentRef<typeof Text>>(null);
  useFocusOnOpen(ref);
  return <T {...props} ref={ref} accessibilityRole="header" {...h1Props} />;
}
