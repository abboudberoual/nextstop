# Next Stop in React Native

A second version of the study app, built to learn React Native. The app you use every day is the one in the folder above, and nothing here changes it.

It runs a 10-question session, explains each answer, brings missed cards back and remembers your progress. It works offline.

Not included: sync, notifications, chapter practice and the progress page. It keeps its own progress, separate from the other app.

## Shared with the other app
- `../src/srs.js` decides which question comes next and when it returns
- `../public/bank.json` holds the questions

The Fall 2026 exams are over, and the shared logic skips finished courses. So this app gives each one a practice exam 30 days from today.

## Run it
You need Node 22.13 or newer and the Expo Go app on your phone, on the same Wi-Fi.

```bash
cd native
npm install
npm start
```

Scan the code that appears. Every pull request also builds an installable Android app: open its "React Native app" check and download `NextStopNative-apk`.

## Test it
```bash
npm test
```
GitHub also finishes a whole session on an Android emulator (`scripts/smoke_test.py`).

## Where things are
- `App.js`: the three screens and what they remember
- `src/Card.js`: one question
- `src/study.js`: the rules of a session, with no screens
- `src/storage.js`: saving on the phone
- `src/MathText.js`: text with formulas
- `scripts/render-math.mjs`: prepares the formulas. Run `npm run math` after changing the questions
