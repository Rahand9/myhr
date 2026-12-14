// White card, 24 radius, Brand/Card shadow. Also the 1 px divider and the label/value row used in cards.
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { T } from '@/components/T';
import { colors, radius, shadow } from '@/constants/theme';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

// One line in a card: optional icon, label on the left, value on the right.
export function Row({
  icon,
  label,
  value,
  strong = true,
  style,
}: {
  icon?: IconName;
  label: string;
  value: string;
  strong?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.row, style]} accessible accessibilityLabel={`${label}: ${value}`}>
      {icon ? <Icon name={icon} size={20} color={colors.text2} /> : null}
      <T v="body" color={colors.text2} style={styles.label}>
        {label}
      </T>
      <T v={strong ? 'bodyStrong' : 'body'} style={styles.value}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.card, boxShadow: shadow.card },
  divider: { height: 1, backgroundColor: colors.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingVertical: 12 },
  label: { flex: 1 },
  value: { textAlign: 'right' },
});
