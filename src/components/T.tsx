// Text in one of the Figma text styles (Display, Title, Heading, Body, Small, Caption, Overline…).
import { Text, type TextProps } from 'react-native';

import { colors, type, type TypeName } from '@/constants/theme';

export function T({ v = 'body', color = colors.ink, style, ...rest }: TextProps & { v?: TypeName; color?: string }) {
  return <Text {...rest} style={[type[v], { color }, style]} />;
}
