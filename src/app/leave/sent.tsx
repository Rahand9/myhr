// 05 Request sent (success state, confetti). Done → Home.
import { useState } from 'react';

import { DoneScreen } from '@/components/DoneScreen';
import { GuardRedirect } from '@/components/Guard';
import { LEAVE } from '@/data/myhr';
import { plural, rangeText, workDays } from '@/lib/calendar';
import { useStore } from '@/store/myhr';

export default function RequestSent() {
  const s = useStore();
  // Keep what was sent: Home clears the request while this screen slides away.
  const [sent] = useState(() =>
    s.leaveSent && s.first && s.last ? { type: s.leaveType, first: s.first, last: s.last } : null,
  );
  if (!sent) return <GuardRedirect to="/home" />;

  const n = workDays(sent.first, sent.last);
  return (
    <DoneScreen
      title="Request sent"
      body="Dilshad usually replies within 1–2 working days. We will notify you when he does."
      bodyWidth={358}
      cardTitle={LEAVE[sent.type].title}
      chip="Waiting for Dilshad"
      chipTone="amber"
      rows={[
        ['calendar-days', 'Dates', rangeText(sent.first, sent.last)],
        ['clock', 'Days', plural(n)],
        ['send', 'Sent', 'Today, 9:41'],
      ]}
    />
  );
}
