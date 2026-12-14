// 03 Choose dates (step 2 of 3): first day, last day, and the error, past-day and too-many-days messages.
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/Button';
import { Calendar, CalendarSummary } from '@/components/Calendar';
import { Screen } from '@/components/Screen';
import { StepHead } from '@/components/StepHead';
import { TopBar } from '@/components/TopBar';
import { isReady, summary } from '@/lib/calendar';
import { useStore } from '@/store/myhr';

export default function ChooseDates() {
  const s = useStore();
  const [animKey, setAnimKey] = useState(0);
  const picks = { first: s.first, last: s.last, error: s.error };

  return (
    <Screen
      title="Choose dates"
      header={<TopBar title="Choose dates" back="/leave" />}
      contentStyle={styles.stack}
      bottom={<Button label="Next" disabled={!isReady(picks)} onPress={() => router.push('/leave/review')} />}>
      <StepHead step={2} title="When are you off?" sub="Tap your first day, then your last day." />
      <Calendar
        picks={picks}
        onTap={(d) => {
          s.tapDay(d);
          setAnimKey((k) => k + 1);
        }}
      />
      <CalendarSummary s={summary(picks, s.leaveType)} animKey={animKey} />
    </Screen>
  );
}

const styles = StyleSheet.create({ stack: { gap: 16 } });
