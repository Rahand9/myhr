// The data shown in the app: the same words and numbers as the Figma screens.
import type { ImageSourcePropType } from 'react-native';

import { BUBBLES } from '@/data/art';

export const TODAY = 11; // Wed 11 Nov 2026, as in the Figma calendar
export const DAYS_IN_MONTH = 30; // November 2026; 1 Nov is a Sunday

export type LeaveType = 'annual' | 'sick' | 'unpaid';

export const LEAVE: Record<LeaveType, { title: string; detail: string; left: number | null; bubble: string }> = {
  annual: { title: 'Annual leave', detail: '14 days left this year', left: 14, bubble: BUBBLES.annual },
  sick: { title: 'Sick leave', detail: '10 days left this year', left: 10, bubble: BUBBLES.sick },
  unpaid: { title: 'Unpaid leave', detail: 'No limit · needs manager approval', left: null, bubble: BUBBLES.unpaid },
};
export const LEAVE_ORDER: LeaveType[] = ['annual', 'sick', 'unpaid'];

export const ASK_HR_MESSAGE =
  'Hi HR, could you check the late-arrival deduction on my October payslip? Thank you, Karwan';

export type Reason = 'client' | 'clock' | 'other';
export const REASONS: { key: Reason; label: string }[] = [
  { key: 'client', label: 'I was with a client' },
  { key: 'clock', label: 'Clock-in did not work' },
  { key: 'other', label: 'Something else' },
];

// ---------- Welcome (first-launch splash, 3 pages) ----------
// Each picture: [image, left, top, size] in the 390 × 844 Figma frame.
type Art = [ImageSourcePropType, number, number, number];
export const WELCOME: { title: string; body: string; art: Art[] }[] = [
  {
    title: 'Time off in two taps',
    body: 'Pick your days and Dilshad approves. No paper forms, no queue at the HR office.',
    art: [
      [require('@/assets/images/welcome/w1-main.png'), 47, 94, 326],
      [require('@/assets/images/welcome/w1-clock.png'), 270, 118, 93],
      [require('@/assets/images/welcome/w1-tick.png'), 26, 380, 81],
    ],
  },
  {
    title: 'Your pay, explained',
    body: 'See your payslip every month, and exactly why it changed.',
    art: [
      [require('@/assets/images/welcome/w2-main.png'), 15, 125, 326],
      [require('@/assets/images/welcome/w2-dollar-a.png'), 268, 164, 102],
      [require('@/assets/images/welcome/w2-dollar-b.png'), 28, 422, 73],
    ],
  },
  {
    title: 'Ask HR in one tap',
    body: 'Ask HR about any payslip line. The dates and amounts are already filled in.',
    art: [
      [require('@/assets/images/welcome/w3-main.png'), 47, 94, 326],
      [require('@/assets/images/welcome/w3-mail.png'), 12, 152, 90],
      [require('@/assets/images/welcome/w3-tick.png'), 40, 368, 78],
      [require('@/assets/images/welcome/w3-thumb.png'), 300, 332, 70],
    ],
  },
];

// ---------- Payslips ----------
export const MONTHS_2026: { month: string; amount: string }[] = [
  { month: 'October 2026', amount: '857,500 IQD' },
  { month: 'September 2026', amount: '907,500 IQD' },
  { month: 'August 2026', amount: '907,500 IQD' },
  { month: 'July 2026', amount: '907,500 IQD' },
  { month: 'June 2026', amount: '907,500 IQD' },
];
