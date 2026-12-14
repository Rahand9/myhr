// An icon exported from Figma (Lucide set), drawn with react-native-svg.
// Icons are decorative: the control around them carries the label.
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { colors } from '@/constants/theme';
import { ICONS, type IconName } from '@/data/icons';

export type { IconName };

export function Icon({
  name,
  size = 20,
  color = colors.ink,
  style,
}: {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const xml = ICONS[name].replaceAll('currentColor', color);
  return (
    <View style={[{ width: size, height: size }, style]} aria-hidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
}

// A flat Figma picture (icon bubble, avatar), also decorative.
export function Art({ xml, size, style }: { xml: string; size: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ width: size, height: size }, style]} aria-hidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
}
