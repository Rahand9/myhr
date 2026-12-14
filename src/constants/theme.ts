// MyHR design tokens. Every value comes from the "Brand/" styles in the Figma file
// (the same values as styles.css in the plain-web version).
import type { TextStyle } from 'react-native';

// ---------- Colours (Figma paint styles) ----------
export const colors = {
  primary: '#0A7461',
  primaryDark: '#075A4B',
  primarySoft: '#DDF3EC',
  sun: '#F2A541',
  sunSoft: '#FFF1DC',
  sunText: '#9A4F00',
  sunStrong: '#C27420',
  ink: '#14161A',
  text2: '#4B505B', // Text secondary
  muted: '#62666F',
  background: '#F5F6F4',
  surface: '#ECEEEB',
  // Line: dividers, the weekend fill, disabled buttons. Change it here only.
  line: '#E3E6E1',
  // Border: outlines that must be seen (3:1 or more, WCAG 1.4.11): text boxes, unticked chips,
  // the year switch, the white "My payslips" pill, weekend days.
  // 3.52:1 on White, 3.25:1 on Background, 3.02:1 on Surface.
  border: '#858A83',
  white: '#FFFFFF',
  error: '#D92D20',
  errorSoft: '#FEF3F2',
  errorText: '#B42318',
  mint: '#D6F3E9',
  sky: '#DCE9FF',
  // Not brand styles: the page behind the phone frame, the frame itself,
  // the disabled welcome Back arrow and the pressed late-arrival row.
  page: '#E4E8E3',
  frame: '#14161A',
  disabledIcon: '#B8BCB6',
  sunPressed: '#FFE6C2',
} as const;

// ---------- Font (Onest 400 / 600 / 700) ----------
export const fonts = {
  regular: 'Onest_400Regular',
  semibold: 'Onest_600SemiBold',
  bold: 'Onest_700Bold',
} as const;

// ---------- Text styles ----------
// Small is ONE token: every Small and Small Strong text follows it (13/18 → 14/20, Lecture 9).
export const SMALL = { fontSize: 14, lineHeight: 20 } as const;

export const type = {
  display: { fontFamily: fonts.bold, fontSize: 36, lineHeight: 42, letterSpacing: -1.08 },
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.52 },
  heading: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.regular, ...SMALL },
  smallStrong: { fontFamily: fonts.semibold, ...SMALL },
  caption: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.66, textTransform: 'uppercase' },
  button: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export type TypeName = keyof typeof type;

// ---------- Effect styles (shadows) ----------
export const shadow = {
  card: '0px 6px 20px 0px rgba(20, 22, 26, 0.05)',
  hero: '0px 10px 28px 0px rgba(10, 116, 97, 0.12)',
  bottom: '0px -4px 16px 0px rgba(16, 24, 40, 0.06)',
  sheet: '0px -8px 32px 0px rgba(16, 24, 40, 0.12)',
} as const;

// Thin outlines drawn inside the box (CSS "inset" shadows), so they take no space.
export const outline = (color: string, width = 1) => `inset 0px 0px 0px ${width}px ${color}`;

// ---------- Radius ----------
export const radius = {
  pill: 999,
  card: 24,
  option: 22,
  row: 20,
  note: 16,
  field: 14,
  day: 12,
} as const;

// ---------- Motion: ease in and out, 350 ms between screens ----------
export const motion = {
  screen: 350,
  sheet: 350,
  scrim: 300,
  press: 120,
  // cubic-bezier(.42, 0, .58, 1), Figma's "ease in and out"
  easeInOut: [0.42, 0, 0.58, 1] as const,
  // cubic-bezier(.2, .8, .2, 1), the sheet sliding up
  sheetEase: [0.2, 0.8, 0.2, 1] as const,
} as const;

// ---------- Phone frame and fixed bars (390 × 844, the Figma frame) ----------
export const FRAME = {
  width: 390,
  height: 844,
  statusBar: 47,
  topBar: 56,
  bottomPad: 30, // white bottom bar padding under the button (home indicator area)
  navBottom: 26, // gap between the nav bar and the bottom edge
  navHeight: 68,
} as const;

// Every tap target is at least this big (BRIEF rule).
export const MIN_TAP = 44;
