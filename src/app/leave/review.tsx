// 04 Check your request (step 3 of 3). Opened without dates (e.g. a reload) → back to Choose dates.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Divider, Row } from '@/components/Card';
import { Field } from '@/components/Field';
import { GuardRedirect } from '@/components/Guard';
import { Art, Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { StepHead } from '@/components/StepHead';
import { T } from '@/components/T';
import { TopBar } from '@/components/TopBar';
import { colors, radius } from '@/constants/theme';
import { BUBBLES } from '@/data/art';
import { LEAVE } from '@/data/myhr';
import { backAtWork, isReady, plural, rangeText, workDays } from '@/lib/calendar';
import { useStore } from '@/store/myhr';

export default function Review() {
  const s = useStore();
  // Send runs once: a double click must not send twice. Coming back here (Back during
  // Sending) allows sending again.
  const sending = useRef(false);
  useFocusEffect(
    useCallback(() => {
      sending.current = false;
    }, []),
  );
  if (!isReady(s) || !s.first || !s.last) return <GuardRedirect to="/leave/dates" />;

  const l = LEAVE[s.leaveType];
  const n = workDays(s.first, s.last);
  const left = l.left === null ? 'unpaid' : `${l.left - n} left after this`;
  const bubble = s.leaveType === 'annual' ? BUBBLES.review : l.bubble;

  return (
    <Screen
      title="Check your request"
      header={<TopBar title="Check and send" back="/leave/dates" />}
      contentStyle={styles.stack}
      bottom={
        <Button
          label="Send request"
          onPress={() => {
            if (sending.current) return;
            sending.current = true;
            s.sendLeave();
            router.push('/leave/sending');
          }}
        />
      }>
      <StepHead step={3} title="Check your request" />
      <Card style={styles.card}>
        <View style={styles.head}>
          <Art xml={bubble} size={44} />
          <View style={styles.headText}>
            <T v="heading">{l.title}</T>
            <T v="small" color={colors.muted}>
              {plural(n)} · {left}
            </T>
          </View>
        </View>
        <Divider />
        <Row icon="calendar-days" label="Dates" value={rangeText(s.first, s.last)} />
        <Row icon="briefcase" label="Back at work" value={backAtWork(s.last)} />
        <Row icon="user-round" label="Approver" value="Dilshad (manager)" />
      </Card>
      <Field
        label="Note for Dilshad (optional)"
        value={s.note}
        onChangeText={s.setNote}
        placeholder="Add a short note, e.g. family wedding"
        maxLength={140}
        height={22}
      />
      <View style={styles.note}>
        <Icon name="bell" size={20} color={colors.primary} style={styles.noteIcon} />
        <T v="body" color={colors.text2} style={styles.flex}>
          We will notify you as soon as Dilshad replies.
        </T>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  card: { paddingVertical: 6, paddingHorizontal: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  headText: { gap: 2 },
  note: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: radius.note, padding: 14, backgroundColor: colors.primarySoft },
  noteIcon: { marginTop: 1 },
  flex: { flex: 1 },
});
