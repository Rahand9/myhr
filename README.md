# MyHR

Request leave and understand your payslip from your phone.

CSE304 Human Computer Interface (University of Kurdistan Hewlêr), final project by Rahand Kamiran.

- **Live app:** https://rahand9.github.io/myhr/ (open on a phone, or on a laptop where it shows inside a phone frame)
- **Figma file:** https://www.figma.com/design/gCvI7FHxMWv0QPLrAIG1Ie/CSE304-%E2%80%93-Rahand-Kamiran-%E2%80%93-MyHR

## The two tasks
1. **Request leave:** Home → Leave type → Choose dates → Check your request → Sending → Request sent.
2. **Check payslip:** Home → My payslips → October payslip → Late arrival → Ask HR → Sent to HR.

## How it was built
- React Native with Expo SDK 58, expo-router and TypeScript, following Lab 8.
- `BRIEF.md` holds the design facts (tasks, colours, font, rules). `design/` holds the final Figma screens.
- The front end was written with Claude Code from the Figma screens, colours and font, one stage at a time (theme, navigation, screens, states, polish, web).
- The web version is exported with `npm run export:web` and served by GitHub Pages from the `agent/pages` branch.

## Run it
```
npm install
npx expo start
```
Then press `w` for the browser, or scan the QR code with Expo Go.
