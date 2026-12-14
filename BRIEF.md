# BRIEF: MyHR (read this first in every session)

## Context
- App: **MyHR**, an HR app for staff at private companies in Erbil. They can request leave and understand their payslip from their phone. CSE304 HCI final project, Rahand Kamiran.
- User: **Karwan Aziz**, 29, sales, out with clients most of the day, uses his phone between meetings. The HR office shuts at 3 pm.
- React Native with **Expo SDK 58** (expo ~58.1.3, react-native 0.88.2, react 19.3), expo-router, TypeScript. Use ONLY APIs that exist in these versions; if unsure, check https://docs.expo.dev/versions/v58.0.0/ and say so.
- Routes in `src/app/`. Other code in `src/components`, `src/constants`, `src/data`, `src/lib`, `src/store`.
- `design/` holds a PNG of every final Figma screen (390 × 844 at 2x). The screens must match them.

## Tasks (every screen belongs to one of them)
- **TASK 1 · Request leave:** Home → Leave type → Choose dates (first day, last day; error if a Friday or Saturday is tapped) → Check your request → Sending your request… (moves on by itself) → Request sent (confetti) → Done → Home.
- **TASK 2 · Check payslip:** Home → My payslips (2025 = empty state) → October payslip → Late arrival deduction → Ask HR sheet slides up (facts filled in, reason chips, message) → Send to HR → Sent to HR (confetti) → Done → Home.
- Welcome (3 pages) is a first-launch splash. It is not part of either task.

## Brand (Figma styles, exact values)
- Colours: Primary #0A7461, Primary Dark #075A4B, Primary Soft #DDF3EC, Sun #F2A541, Sun Soft #FFF1DC, Sun Text #9A4F00, Sun Strong #C27420, Ink #14161A, Text secondary #4B505B, Muted #62666F, Background #F5F6F4, Surface #ECEEEB, Line #E3E6E1, White #FFFFFF, Error #D92D20, Error Soft #FEF3F2, Error Text #B42318, Mint #D6F3E9, Sky #DCE9FF.
- Font: **Onest** 400 / 600 / 700.
- Type: Display 36/42 Bold · Title 26/32 Bold · Heading 17/24 SemiBold · Body 15/22 · Body Strong 15/22 SemiBold · Small 13/18 · Small Strong 13/18 SemiBold · Caption 12/16 SemiBold · Overline 11/14 Bold caps · Button 16/20 SemiBold.
- Shadows: Card 0 6 20 rgba(20,22,26,.05) · Hero 0 10 28 rgba(10,116,97,.12) · Bottom bar 0 −4 16 rgba(16,24,40,.06) · Sheet 0 −8 32 rgba(16,24,40,.12).
- Motion: ease in and out, 350 ms between screens. Buttons: Pressed = Primary Dark and slightly smaller; Disabled = Line fill with Text secondary label.

## Rules
- Match the screenshots in `design/`: spacing, sizes, colours, radius, shadows, words and numbers.
- Every tap target is at least 44 × 44. Text contrast is at least 4.5 : 1. Errors use an icon and words, never colour alone.
- Every screen has Back or Home. Every ending's main button goes to Home.
- All four states must be reachable by tapping: loading, success, error, empty.
- **No extra features.** Only the two tasks.
- Behaviour reference (already checked against Figma): the plain-web version in `../../6 MyHR app/app.js`.
