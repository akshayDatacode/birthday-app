# Little World ❤️ — Mission 23

An offline birthday app (Expo SDK 58, React Native, TypeScript). No login, no backend, no internet needed.

## Personalise
Edit **only** `src/config/birthdayConfig.ts`: names, messages, 100 reasons, quizzes, missions, letters, museum, fortunes, bucket list, gifts, the Golden Ticket promise, and the original 5-layer journey (`classic`).

- **Photos:** copy into `assets/images/memories/`, then replace `photo: null` with `photo: require('../../assets/images/memories/your-file.jpg')`.
- **Voice notes:** copy into `assets/audio/voice/`, then replace `file: null` in `voiceNotes` with `file: require('../../assets/audio/voice/good-morning.mp3')`.
- Add the file *before* writing the `require(...)`. A missing file breaks the build.
- Run `npm test` after editing. It catches typos such as broken letter/photo ids or out-of-range answers.

## Run
```bash
nvm use 24          # Expo SDK 58 needs Node 22.13+
npm install
npx expo start      # scan the QR with Expo Go on Android
npm test            # engine + config tests
npm run typecheck
```

## Build the Android APK
```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview   # eas.json already outputs an .apk
```
Download the APK from the link EAS prints and install it on the phone. It works fully offline.

Before handing the phone over, open **Achievements → Reset all progress** to clear your test runs.
