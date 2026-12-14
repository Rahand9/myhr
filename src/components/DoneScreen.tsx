// The two success screens (Request sent, Sent to HR): tick, title, a summary card, confetti, Done → Home.
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Divider, Row } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Confetti } from '@/components/Confetti';
import { SuccessTick } from '@/components/Feedback';
import type { IconName } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { ScreenTitle, T } from '@/components/T';
import { colors } from '@/constants/theme';
import { goHome } from '@/lib/nav';

export function DoneScreen(o: {
  title: string;
  body: string;
  bodyWidth: number;
  cardTitle: string;
  chip: string;
  chipTone: 'amber' | 'success';
  rows: [IconName, string, string][];
}) {
  return (
    <Screen
      title={o.title}
      contentTop={83}
      bottom={<Button label="Done" onPress={goHome} />}
      overlay={<Confetti />}>
      <View style={styles.stack}>
        <SuccessTick />
        <ScreenTitle v="title" style={styles.center} accessibilityLiveRegion="polite">
          {o.title}
        </ScreenTitle>
        <T v="body" color={colors.text2} style={[styles.center, { maxWidth: o.bodyWidth }]}>
          {o.body}
        </T>
        <Card style={styles.card}>
          <View style={styles.head}>
            <T v="heading" style={styles.flex}>
              {o.cardTitle}
            </T>
            <Chip label={o.chip} tone={o.chipTone} />
          </View>
          <Divider />
          {o.rows.map(([icon, k, v]) => (
            <Row key={k} icon={icon} label={k} value={v} />
          ))}
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { alignItems: 'center', gap: 16 },
  center: { textAlign: 'center', width: '100%' },
  card: { width: '100%', paddingVertical: 6, paddingHorizontal: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  flex: { flex: 1 },
});
