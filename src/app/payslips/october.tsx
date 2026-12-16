// 07 October payslip: net pay, earnings, deductions. The late-arrival line opens the details.
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Divider, Row } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { TopBar } from '@/components/TopBar';
import { colors } from '@/constants/theme';
import { goBackOr } from '@/lib/nav';

export default function OctoberPayslip() {
  return (
    <Screen
      title="October payslip"
      header={<TopBar title="October payslip" onBack={() => goBackOr('/payslips')} />}
      contentTop={64}
      contentStyle={styles.stack}>
      <Card style={styles.net}>
        <T v="overline" color={colors.muted}>
          Net pay · paid Sun 1 Nov
        </T>
        <T v="display">857,500 IQD</T>
        <Chip label="50,000 IQD less than September" />
        <View style={styles.split} aria-hidden>
          <View style={[styles.bar, { flex: 286, backgroundColor: colors.primary }]} />
          <View style={[styles.bar, { flex: 28, backgroundColor: colors.sunStrong }]} />
        </View>
        <View style={styles.legend}>
          <LegendItem color={colors.primary} label="Net pay" value="857,500 IQD" />
          <LegendItem color={colors.sunStrong} label="Deducted" value="92,500 IQD" />
        </View>
      </Card>

      <Card style={styles.lines}>
        <T v="overline" color={colors.muted}>
          Earnings
        </T>
        <Row label="Basic salary" value="850,000 IQD" strong={false} />
        <Row label="Transport allowance" value="100,000 IQD" strong={false} />
        <Divider />
        <Row label="Total earnings" value="950,000 IQD" />
      </Card>

      <Card style={styles.lines}>
        <T v="overline" color={colors.muted}>
          Deductions
        </T>
        <Row label="Social security" value="−42,500 IQD" strong={false} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Late arrival, new, −50,000 IQD. See why it was taken"
          onPress={() => router.push('/payslips/late')}
          style={({ pressed }) => [styles.late, pressed && styles.latePressed]}>
          <T v="bodyStrong">Late arrival</T>
          <View style={styles.chipWrap}>
            <Chip label="New" />
          </View>
          <View style={styles.flex} />
          <T v="bodyStrong">−50,000 IQD</T>
          <Icon name="chevron-right" size={18} color={colors.sunText} />
        </Pressable>
        <Divider />
        <Row label="Total deductions" value="−92,500 IQD" />
      </Card>

      <T v="small" color={colors.muted} style={styles.center}>
        Tap Late arrival to see why it was taken.
      </T>
    </Screen>
  );
}

function LegendItem({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={styles.key}>
        <View style={[styles.keyDot, { backgroundColor: color }]} />
        <T v="small" color={colors.muted}>
          {label}
        </T>
      </View>
      <T v="bodyStrong">{value}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  net: { paddingVertical: 18, paddingHorizontal: 20, gap: 10 },
  split: { flexDirection: 'row', gap: 4, height: 10 },
  bar: { borderRadius: 5 },
  legend: { flexDirection: 'row', gap: 24 },
  legendItem: { gap: 2 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  keyDot: { width: 8, height: 8, borderRadius: 4 },
  lines: { paddingVertical: 8, paddingHorizontal: 16 },
  late: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: colors.sunSoft,
  },
  latePressed: { transform: [{ scale: 0.98 }], backgroundColor: colors.sunPressed },
  chipWrap: { alignSelf: 'center' },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
});
