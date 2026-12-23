# Steadfast

A fasting planner for iPhone: setup questions, a live countdown ring, a daily checklist, meals, a grocery list, progress, reminders, and two widgets. Everything stays on the phone.

## Put it on an iPhone
1. Join the Apple Developer Program and wait for approval: https://developer.apple.com/programs/enroll
2. Make a free Expo account: https://expo.dev/signup
3. Double-click `Put Steadfast on my iPhone.cmd` and sign in when asked.
4. In App Store Connect (https://appstoreconnect.apple.com), open the app, then TestFlight. Add yourself to an internal testing group if you are not in one.
5. Install TestFlight on the iPhone, open the invitation, and install Steadfast.

For each later version, open the same `.cmd` file again.

## For whoever changes the code
- `src/plan.ts`: every rule (who may fast, times, meals, reminders, widget timelines). No UI. `npm test` checks it.
- `src/body.ts`: height, weight, targets, portions and the weight trend. The web version embeds this same file.
- `src/widgets.tsx`: the two widgets. A widget function can use only what is inside it or in its props.
- `src/phone.ts`: alerts and widgets. `src/phone.web.ts` is a stand-in for the browser preview (`npx expo start --web`).
- Ticks made on the Checklist widget are saved in the widget's timeline. `harvest()` moves them into the app's log. Always read them before drawing the widget again.
- Expo Go cannot run this app, because it has widgets.
- The bundle ID `app.steadfastfasting.ios` in `app.json` cannot change after the first upload.
