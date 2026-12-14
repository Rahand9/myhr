// A small status chip with a dot: amber ("Lower than usual", "New") or success ("Sent").
import { StyleSheet, View } from 'react-native';

import { T } from '@/components/T';
import { colors, radius } from '@/constants/theme';

export function Chip({ label, tone = 'amber' }: { label: string; tone?: 'amber' | 'success' }) {
  const amber = tone === 'amber';
  return (
    <View style={[styles.chip, { backgroundColor: amber ? colors.sunSoft : colors.primarySoft }]}>
      <View style={[styles.dot, { backgroundColor: amber ? colors.sun : colors.primary }]} />
      <T v="caption" color={amber ? colors.sunText : colors.primary} numberOfLines={1}>
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    height: 24,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
