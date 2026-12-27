# Take Up Daily: Pray & Fast

A Christian habit and discipline app for iPhone: prayer list, Bible reading, Scripture memory, worship and more on the days you choose, and fasting with a live countdown, ready-made fasts, passages, meals and groceries. An “I’m hungry” button that brings up one person to pray for. Four widgets and a Lock Screen countdown. Everything stays on the phone.

It was called Steadfast. The IDs, the storage key and the backup marker keep that name, so nobody loses anything.

## Put it on an iPhone
1. Join the Apple Developer Program and wait for approval: https://developer.apple.com/programs/enroll
2. Make a free Expo account: https://expo.dev/signup
3. Double-click `Put Steadfast on my iPhone.cmd` and sign in when asked.
4. In App Store Connect (https://appstoreconnect.apple.com), open the app, then TestFlight. Add yourself to an internal testing group if you are not in one.
5. Install TestFlight on the iPhone, open the invitation, and install Take Up Daily.

For each later version, open the same `.cmd` file again.

## For whoever changes the code
- `src/plan.ts`: every rule (who may fast, times, meals, reminders, widget timelines). No UI. `npm test` checks it.
- `src/body.ts`: height, weight, targets, portions and the weight trend. The web version embeds this same file.
- `src/disciplines.ts`: the disciplines, their days of the week, and the ready-made fasts. `src/verses.ts`: Scripture memory. `src/scripture.ts`: the words of a verse, from YouVersion. It needs an app key from platform.youversion.com, saved in the Expo project as `EXPO_PUBLIC_YVP_APP_KEY` (production). Never put the key in this repository. Without it, verses open in the Bible app.
- `src/widgets.tsx`: the four widgets and the Lock Screen countdown. A widget function can use only what is inside it or in its props.
- `src/phone.ts`: alerts and widgets. `src/phone.web.ts` is a stand-in for the browser preview (`npx expo start --web`).
- Ticks made on the Checklist widget are saved in the widget's timeline. `harvest()` moves them into the app's log. Always read them before drawing the widget again.
- Expo Go cannot run this app, because it has widgets.
- The bundle ID `app.steadfastfasting.ios` in `app.json` cannot change after the first upload.
