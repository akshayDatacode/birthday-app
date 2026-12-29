# Little World ❤️ — Mission 23

An Expo SDK 58 birthday app (React Native, TypeScript). Progress continues to work offline and syncs to an optional NestJS API backed by Neon PostgreSQL.

## Personalise
Edit **only** `src/config/birthdayConfig.ts`: names, messages, 100 reasons, quizzes, missions, letters, museum, fortunes, bucket list, gifts, the Golden Ticket promise, and the original 5-layer journey (`classic`).

- **Photos:** copy into `assets/images/memories/`, then replace `photo: null` with `photo: require('../../assets/images/memories/your-file.jpg')`.
- **Voice notes:** copy into `assets/audio/voice/`, then replace `file: null` in `voiceNotes` with `file: require('../../assets/audio/voice/good-morning.mp3')`.
- Add the file *before* writing the `require(...)`. A missing file breaks the build.
- Run `npm test` after editing. It catches typos such as broken letter/photo ids or out-of-range answers.

### Today's Happiness Challenge
Everything is in `happinessChallenge` in `src/config/birthdayConfig.ts`: the challenge list, replies, XP and on/off flags.

- **WhatsApp number:** replace `91XXXXXXXXXX` with country code + number. Until then WhatsApp opens and asks which chat to use.
- **Challenges:** one per local calendar day, in list order. Set `active: false` to skip one. Don't change an `id` that has been used: history refers to it.
- **Media** stays on the phone and is never uploaded. The web version keeps text only.
- Recording needs a new build (`RECORD_AUDIO` permission and native modules were added).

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

## Optional cloud progress (Neon + NestJS)

The mobile app talks only to the NestJS API. Keep `DATABASE_URL` and `JWT_SECRET` on the server; they must never be added to Expo variables.

### API setup

1. Create a Neon PostgreSQL database and copy its pooled connection string (`-pooler` hostname). Use TLS and keep the URL private.
2. In `backend/`, copy `.env.example` to `.env`, set `DATABASE_URL`, a random `JWT_SECRET` with at least 32 characters, `PORT=3000`, and an exact comma-separated `CORS_ORIGIN` allowlist.
3. Install and run the API with Node 22.13 or newer:

   ```sh
   cd backend
   npm install
   npm run migration:run
   npm run start
   ```

   Run `npm run build && npm run start:prod` for production. Run the migration command as a release step before starting new API instances. The migration is tracked in `schema_migrations` and can safely be run again.

### Mobile setup

Set `EXPO_PUBLIC_API_URL` to the deployed HTTPS API origin (for example, `https://api.example.com`) in the Expo build environment. For local development use a reachable LAN address, not `localhost` on a physical phone. The SDK-matched SecureStore and Crypto modules are pinned in `package.json` and `package-lock.json`; install with `npm ci` in `LittleWorld/`. Native identity credentials are held in iOS Keychain / Android Keystore; web builds use AsyncStorage and therefore depend on browser profile security.

On first launch, the client creates a UUID and a 256-bit random recovery secret. The server stores only the SHA-256 hash of that secret and issues a 30-day JWT. Open **Achievements → Cloud backup & recovery** and save the displayed JSON recovery code privately. On another device, paste it into the recovery field. The code is a bearer credential for that anonymous profile; anyone who gets it can access that progress. There is no email-based recovery.

### API

All routes are under `/api`. Authenticated routes require `Authorization: Bearer <accessToken>`.

| Method and route | Purpose |
| --- | --- |
| `POST /users/register` | Register/reconnect a device using `{ userId, recoverySecret }`; returns a JWT. |
| `POST /users/recover` | Verify the same recovery credentials and issue a token. |
| `GET /users/me` | Return the token owner’s profile. |
| `GET /progress` | Return the owner’s complete saved app state and summary. |
| `PUT /progress` | Sync `{ state, deviceId, baseVersion }`; server merges monotonic progress and protects mutable state from stale device snapshots. |
| `POST /progress/reset` | Clear the authenticated user’s cloud progress in one transaction. |
| `PUT /progress/fields` | Update the authenticated profile’s display name. |
| `GET /health` | Database-backed health check for deployment probes. |
| `GET /missions/progress` | List completed missions. |
| `POST /missions/:missionId/complete` | Complete once; returns `firstCompletion` false for duplicate requests. |
| `GET /challenges/history` | List the owner’s completed happiness challenges. Completion itself syncs through `PUT /progress`. |
| `GET /rewards` | List unlocked rewards. |
| `POST /rewards/:rewardId/unlock` | Idempotently unlock a reward. |
| `GET /letters/revealed` | List revealed letters. |
| `POST /letters/:letterId/reveal` | Record a reveal once. |

The API uses parameterized PostgreSQL queries, UUID-owned records, DTO validation, a global rate limit, helmet headers, and CORS allowlisting. Migrations create indexes and unique `(user_id, item_id)` constraints. The client writes to AsyncStorage immediately and retries cloud sync when the app becomes active or state changes; failed requests leave local progress usable. “Reset all progress” is queued offline and clears the authenticated cloud profile transactionally when connectivity returns.

### Deployment notes

Deploy `backend/` to a Node hosting service, set the four backend environment values there, and run the migration release step. Configure its database-backed health probe against `/api/health`. Set the Expo public API URL in the EAS/Netlify build environment and rebuild the client. Neon credentials belong only in the API host’s secret store.
