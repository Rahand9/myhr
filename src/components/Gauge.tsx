// Home tiles: an open ring (270°, starting bottom-left) filled to the real value, icon in the middle.
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Icon, type IconName } from '@/components/Icon';
import { colors } from '@/constants/theme';

const CX = 48;
const CY = 48;
const R = 43.5;
const pt = (deg: number) => [CX + R * Math.cos((deg * Math.PI) / 180), CY + R * Math.sin((deg * Math.PI) / 180)];
function arc(from: number, sweep: number) {
  const [x1, y1] = pt(from);
  const [x2, y2] = pt(from + sweep);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${sweep > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export function Gauge({ fraction, color, icon }: { fraction: number; color: string; icon: IconName }) {
  return (
    <View style={styles.gauge} aria-hidden importantForAccessibility="no-hide-descendants">
      <Svg width={96} height={84} viewBox="0 0 96 84" fill="none" style={StyleSheet.absoluteFill}>
        <Path d={arc(135, 270)} stroke={colors.surface} strokeWidth={9} strokeLinecap="round" />
        <Path d={arc(135, 270 * fraction)} stroke={color} strokeWidth={9} strokeLinecap="round" />
      </Svg>
      <Icon name={icon} size={24} color={color} style={styles.icon} />
    </View>
  );
}

const styles = StyleSheet.create({
  gauge: { width: 96, height: 84 },
  icon: { position: 'absolute', left: 36, top: 34 },
});
