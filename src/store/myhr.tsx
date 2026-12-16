// App state, kept in memory only (no storage): reloading starts clean, so a demo always starts fresh.
// Same fields and rules as `state` in app.js (plain-web version).
import { createContext, use, useState, type ReactNode } from 'react';

import { ASK_HR_MESSAGE, type LeaveType, type Reason } from '@/data/myhr';
import { tapDay as pickDay, type Picks } from '@/lib/calendar';
import { shotPreset } from '@/lib/shot';

export type MyHRState = Picks & {
  leaveType: LeaveType;
  note: string;
  leaveSent: boolean;
  year: 2025 | 2026;
  reasons: Record<Reason, boolean>;
  hrMessage: string;
  hrSent: boolean;
};

const FRESH: MyHRState = {
  leaveType: 'annual',
  first: null, // first day off (day of November)
  last: null, // last day off
  error: null, // set when a wrong day is tapped
  note: '',
  leaveSent: false,
  year: 2026,
  reasons: { client: false, clock: false, other: false },
  hrMessage: ASK_HR_MESSAGE,
  hrSent: false,
};

type Actions = {
  pickLeave: (t: LeaveType) => void;
  tapDay: (d: number) => void;
  setNote: (s: string) => void;
  sendLeave: () => void;
  setYear: (y: 2025 | 2026) => void;
  toggleReason: (r: Reason) => void;
  setHrMessage: (s: string) => void;
  sendHr: () => void;
  resetFinished: () => void;
};

const Ctx = createContext<(MyHRState & Actions) | null>(null);

function initialState(): MyHRState {
  const preset = shotPreset();
  if (!preset) return FRESH;
  // Dev-only screenshot presets (?shot&state=…), the same as the plain-web version.
  const range = { first: 15, last: 16 };
  switch (preset) {
    case 'first':
      return { ...FRESH, first: 15 };
    case 'range':
    case 'review':
      return { ...FRESH, ...range };
    case 'error':
      return { ...FRESH, error: { type: 'weekend', day: 13 } };
    case 'sending':
    case 'sent':
      return { ...FRESH, ...range, leaveSent: true };
    case 'empty':
      return { ...FRESH, year: 2025 };
    case 'askempty':
      return { ...FRESH, hrMessage: '' };
    case 'hrsent':
      return { ...FRESH, hrSent: true };
    default:
      return FRESH;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState<MyHRState>(initialState);

  const actions: Actions = {
    pickLeave: (t) =>
      set((p) => (p.leaveType === t ? p : { ...p, leaveType: t, first: null, last: null, error: null })),
    tapDay: (d) =>
      set((p) => {
        const { first, last, error } = pickDay(p, d, p.leaveType);
        return { ...p, first, last, error };
      }),
    setNote: (note) => set((p) => ({ ...p, note })),
    sendLeave: () => set((p) => ({ ...p, leaveSent: true })),
    setYear: (year) => set((p) => ({ ...p, year })),
    toggleReason: (r) => set((p) => ({ ...p, reasons: { ...p.reasons, [r]: !p.reasons[r] } })),
    setHrMessage: (hrMessage) => set((p) => ({ ...p, hrMessage })),
    sendHr: () => set((p) => ({ ...p, hrSent: true })),
    // Back on Home after finishing a task: start the next try clean (render() in app.js).
    resetFinished: () =>
      set((p) =>
        p.leaveSent || p.hrSent
          ? {
              ...p,
              first: null,
              last: null,
              error: null,
              note: '',
              leaveSent: false,
              hrSent: false,
              reasons: { client: false, clock: false, other: false },
              hrMessage: ASK_HR_MESSAGE,
            }
          : p,
      ),
  };

  return <Ctx value={{ ...s, ...actions }}>{children}</Ctx>;
}

export function useStore() {
  const v = use(Ctx);
  if (!v) throw new Error('useStore must be used inside <StoreProvider>');
  return v;
}
