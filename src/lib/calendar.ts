// Calendar rules for November 2026, ported from app.js (plain-web version).
// One change: tapping the same day twice asks for one day off.
// Friday and Saturday are the weekend. Today is Wed 11 Nov.
import { DAYS_IN_MONTH, LEAVE, TODAY, type LeaveType } from '@/data/myhr';

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const FULL_DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const weekday = (d: number) => (d - 1) % 7; // 1 Nov 2026 is a Sunday
export const isWeekend = (d: number) => weekday(d) === 5 || weekday(d) === 6; // Friday and Saturday are off
export const dayLabel = (d: number) => `${DAY_NAMES[weekday(d)]} ${d}`;
// Keep "Sun 15 Nov" on one line (non-breaking spaces)
export const nbsp = (s: string) => s.replace(/ /g, ' ');

export function workDays(a: number, b: number) {
  let n = 0;
  for (let d = a; d <= b; d++) if (!isWeekend(d)) n++;
  return n;
}
export function nextWorkDay(d: number) {
  let x = d + 1;
  while (x <= DAYS_IN_MONTH && isWeekend(x)) x++;
  return x;
}
export function prevWorkDay(d: number) {
  let x = d - 1;
  while (x >= 1 && isWeekend(x)) x--;
  return x;
}
export function backAtWork(last: number) {
  const n = nextWorkDay(last);
  return n > DAYS_IN_MONTH ? 'Tue 1 Dec' : `${dayLabel(n)} Nov`;
}
export function rangeText(a: number, b: number) {
  return a === b ? `${dayLabel(a)} Nov` : `${dayLabel(a)} – ${dayLabel(b)} Nov`;
}
export const plural = (n: number) => `${n} work day${n > 1 ? 's' : ''}`;

// ---------- Picking days ----------
export type DayError =
  | { type: 'weekend'; day: number }
  | { type: 'past'; day: number }
  | { type: 'too-many'; day: number; days: number };

export type Picks = { first: number | null; last: number | null; error: DayError | null };

// What happens when a day is tapped (tapDay in app.js).
export function tapDay(p: Picks, d: number, leaveType: LeaveType): Picks {
  const s = { ...p };
  if (d < TODAY) {
    s.error = { type: 'past', day: d };
  } else if (isWeekend(d)) {
    s.error = { type: 'weekend', day: d };
    s.last = null;
  } else if (!s.first || (s.first && s.last)) {
    s.first = d;
    s.last = null;
    s.error = null;
  } else if (d === s.first) {
    // tapped the same day twice: one day off
    s.last = d;
    s.error = null;
  } else if (d < s.first) {
    s.first = d;
    s.error = null;
  } else {
    const n = workDays(s.first, d);
    const left = LEAVE[leaveType].left;
    if (left !== null && n > left) {
      s.error = { type: 'too-many', day: d, days: n };
      s.last = null;
    } else {
      s.last = d;
      s.error = null;
    }
  }
  return s;
}

export const isReady = (p: Picks) => !!(p.first && p.last && !p.error);

export function inRange(p: Picks, d: number) {
  return !!p.first && (d === p.first || (!!p.last && d >= p.first && d <= p.last && !isWeekend(d)));
}

// Screen-reader label for a day: "Friday 13 November, weekend"
export function dayA11yLabel(p: Picks, d: number) {
  return `${FULL_DAY[weekday(d)]} ${d} November${isWeekend(d) ? ', weekend' : ''}${d < TODAY ? ', passed' : ''}${
    inRange(p, d) ? ', selected' : ''
  }`;
}

// ---------- The message under the calendar (summaryHTML in app.js) ----------
export type Summary =
  | { kind: 'error'; head: string; body: string }
  | { kind: 'range'; head: string; body: string; small: string }
  | { kind: 'first'; body: string }
  | { kind: 'empty'; body: string };

export function summary(p: Picks, leaveType: LeaveType): Summary {
  if (p.error) {
    const e = p.error;
    let head: string;
    let body: string;
    if (e.type === 'weekend') {
      head = `${e.day} Nov is a ${FULL_DAY[weekday(e.day)]}`;
      if (p.first) {
        const prev = prevWorkDay(e.day);
        body = `Fridays and Saturdays are already off. End on a work day, like ${nbsp(
          dayLabel(prev >= p.first ? prev : nextWorkDay(e.day)) + ' Nov',
        )}.`;
      } else {
        body = `Fridays and Saturdays are already off. Start on a work day, like ${nbsp(dayLabel(nextWorkDay(e.day)) + ' Nov')}.`;
      }
    } else if (e.type === 'past') {
      head = `${e.day} Nov has already passed`;
      body = `Pick a day from today, ${nbsp('Wed 11 Nov')}, onwards.`;
    } else {
      const l = LEAVE[leaveType];
      head = `That is ${e.days} work days`;
      body = `You have ${l.left} days of ${l.title.toLowerCase()} left. Pick an earlier last day.`;
    }
    return { kind: 'error', head, body };
  }
  if (p.first && p.last) {
    const n = workDays(p.first, p.last);
    const l = LEAVE[leaveType];
    const left = l.left === null ? 'unpaid' : `${l.left - n} days left after this`;
    return { kind: 'range', head: rangeText(p.first, p.last), body: `${plural(n)} · ${left}`, small: `Back at work ${backAtWork(p.last)}` };
  }
  if (p.first) {
    return {
      kind: 'first',
      body: `${nbsp(dayLabel(p.first) + ' Nov')} picked. Tap your last day, or tap ${p.first} again for one day.`,
    };
  }
  return { kind: 'empty', body: `Pick your first day off, like ${nbsp('Sun 15 Nov')}.` };
}
