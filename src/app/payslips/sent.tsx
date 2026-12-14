// 08b Sent to HR (success state, confetti). Done → Home.
import { useState } from 'react';

import { DoneScreen } from '@/components/DoneScreen';
import { GuardRedirect } from '@/components/Guard';
import { useStore } from '@/store/myhr';

export default function SentToHR() {
  const { hrSent } = useStore();
  // Keep the success screen while it slides away (Home clears hrSent).
  const [sent] = useState(hrSent);
  if (!sent) return <GuardRedirect to="/home" />;
  return (
    <DoneScreen
      title="Sent to HR"
      body="Shilan in HR usually replies within 1–3 working days. We will notify you in MyHR."
      bodyWidth={340}
      cardTitle="Late arrival · October"
      chip="Sent"
      chipTone="success"
      rows={[
        ['calendar-x', 'Dates', 'Mon 5 & Wed 14 Oct'],
        ['coins', 'Amount', '−50,000 IQD'],
        ['send', 'Sent', 'Today, 9:41'],
      ]}
    />
  );
}
