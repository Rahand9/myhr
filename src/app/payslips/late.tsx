// 08 Deduction details (late arrival). "Ask HR about this" slides up the Ask HR sheet (08a).
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AskHrSheet } from '@/components/AskHrSheet';
import { Button } from '@/components/Button';
import { Card, Divider, Row } from '@/components/Card';
import { Art, Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { TopBar } from '@/components/TopBar';
import { colors, radius } from '@/constants/theme';
import { BUBBLES } from '@/data/art';
import { nbsp } from '@/lib/calendar';
import { focusNode } from '@/lib/focus';
import { goHome } from '@/lib/nav';
import { shotPreset } from '@/lib/shot';
import { useStore } from '@/store/myhr';

export default function Deduction() {
  const { sendHr } = useStore();
  const [askOpen, setAskOpen] = useState(() => shotPreset()?.startsWith('ask') ?? false);
  const close = useCallback(() => setAskOpen(false), []);
  const askBtn = useRef<ComponentRef<typeof Pressable>>(null);
  // Send to HR runs once: a double click must not send twice (or land on the next screen).
  const sent = useRef(false);

  // When the sheet closes without sending, focus goes back to "Ask HR about this".
  const wasOpen = useRef(askOpen);
  useEffect(() => {
    if (askOpen) sent.current = false;
    else if (wasOpen.current && !sent.current) focusNode(askBtn.current);
    wasOpen.current = askOpen;
  }, [askOpen]);

  return (
    <Screen
      title="Late arrival deduction"
      header={<TopBar title="Deduction" back="/payslips/october" />}
      contentTop={64}
      contentStyle={styles.stack}
      behindSheet={askOpen}
      bottomButtons={2}
      bottom={
        <>
          <Button label="Done" onPress={goHome} />
          <Button ref={askBtn} label="Ask HR about this" variant="text" onPress={() => setAskOpen(true)} />
        </>
      }
      overlay={
        <AskHrSheet
          open={askOpen}
          onClose={close}
          onSend={() => {
            if (sent.current) return;
            sent.current = true;
            sendHr();
            router.replace('/payslips/sent');
          }}
        />
      }>
      <View style={styles.head}>
        <Art xml={BUBBLES.late} size={52} />
        <View style={styles.headText}>
          <T v="title" level={2}>
            Late arrival · 2 days
          </T>
          <T v="small" color={colors.muted}>
            October 2026 payslip
          </T>
        </View>
      </View>
      <View style={styles.note}>
        <Icon name="info" size={20} color={colors.primary} style={styles.noteIcon} />
        <T v="body" color={colors.text2} style={styles.flex}>
          Work starts at 8:30 and you have until 8:45. Each later clock-in costs {nbsp('25,000 IQD')}.
        </T>
      </View>
      <Card style={styles.days}>
        <Row icon="calendar-x" label="Mon 5 Oct · in at 8:52" value="−25,000 IQD" style={styles.dayRow} />
        <Row icon="calendar-x" label="Wed 14 Oct · in at 9:10" value="−25,000 IQD" style={styles.dayRow} />
        <Divider />
        <Row label="Total taken off" value="−50,000 IQD" style={styles.dayRow} />
      </Card>
      <T v="small" color={colors.muted}>
        Think this is wrong? Ask HR: your message will already include these two dates.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headText: { gap: 2, flex: 1 },
  note: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: radius.note, padding: 14, backgroundColor: colors.primarySoft },
  noteIcon: { marginTop: 1 },
  flex: { flex: 1 },
  days: { paddingVertical: 8, paddingHorizontal: 16 },
  dayRow: { minHeight: 50, paddingVertical: 14 },
});
