# Little World ❤️ — Mission 23

An Expo SDK 58 birthday app (React Native, TypeScript). Progress continues to work offline and syncs to an optional NestJS API backed by Neon PostgreSQL.

## Personalise
Edit **only** `src/config/birthdayConfig.ts`: names, messages, 100 reasons, quizzes, missions, letters, museum, fortunes, bucket list, gifts, the Golden Ticket promise, and the original 5-layer journey (`classic`).

- **Photos:** copy into `assets/images/memories/`, then replace `photo: null` with `photo: require('../../assets/images/memories/your-file.jpg')`.
- **Voice notes:** copy into `assets/audio/voice/`, then replace `file: null` in `voiceNotes` with `file: require('../../assets/audio/voice/good-morning.mp3')`.
- Add the file *before* writing the `require(...)`. A missing file breaks the build.
- Run `npm test` after editing. It catches typos such as broken letter/photo ids or out-of-range answers.

### Mini Challenges
A separate feature from Make Me Smile (`happiness`). Everything is in `miniChallenges` in `src/config/birthdayConfig.ts`.

Each local calendar day has one challenge card. She shares the card, does the challenge in WhatsApp (its camera, mic or keyboard), then marks it complete for XP. The app takes no photos or recordings and can't check what was sent.

- **WhatsApp number:** replace `91XXXXXXXXXX` with country code + number so "Open chat" goes straight to it. The card image always goes through the share sheet, where she picks the chat.
- **Challenges:** shown in list order. `doWith` is `camera`, `voice`, `text` or `none`. Set `active: false` to skip one, add new ones at the end, and don't change a used `id`.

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
2. In `backend/`, copy `.env.example` to `.env`, set `DATABASE_URL` and a random `JWT_SECRET` with at least 32 characters. CORS is temporarily open to browser origins in every environment; restore an exact comma-separated `CORS_ORIGIN` allowlist before production use.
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

On first launch the app offers **Log in / Sign up** once; it can be skipped. Without a login, the client uses a guest profile: a UUID and a 256-bit random recovery secret. The server stores only the SHA-256 hash of that secret and issues a 30-day JWT. **Your Account → Recovery code** shows the code that moves a guest profile to another device; anyone who gets it can access that progress. There is no email-based recovery.

| Screen | Route | What it does |
| --- | --- | --- |
| Log in / Sign up | `/login` | Phone + password. Can merge this phone's progress into the account. |
| Your Account | `/cloud-account` | Cloud status, display name, log out, guest recovery code. |
| Cloud history | `/cloud-history` | Missions, letters, rewards and challenges recorded by the server. |
| Our Couple | `/couple` | Create or rotate an invite code, join with one, see both members. Needs a phone login. |

While a phone account is signed in, the guest progress is set aside on the device and returns on log-out. Logging out first syncs, and warns if something could not be saved. When a session expires, play continues offline and syncs after logging in again. Without `EXPO_PUBLIC_API_URL`, all of these entry points stay hidden.

The API also supports phone-number and password accounts. Phone numbers must be supplied in international E.164 format (for example, `+14155552671`; spaces, parentheses, periods, and hyphens are ignored). Passwords must contain 12–128 characters. Phone/password registration does not verify phone ownership; phone verification is not part of this release. Existing recovery-code accounts remain supported.

### API

All routes are under `/api`. Authenticated routes require `Authorization: Bearer <accessToken>`.

| Method and route | Purpose |
| --- | --- |
| `POST /auth/register` | Create an account using `{ phoneNumber, password }`; returns a JWT. |
| `POST /auth/login` | Authenticate using `{ phoneNumber, password }`; returns a JWT. |
| `POST /couples/invitations` | Authenticated user creates a couple and invitation with `{ name }`, or rotates the owner’s pending invitation. |
| `POST /couples/invitations/accept` | Authenticated user joins through `{ inviteCode }`; invite is single-use and expires after 24 hours. If the caller is still alone in a couple they created, that couple is replaced. |
| `GET /couples/current` | Return the caller’s couple and members, or `{ "couple": null }` before pairing. |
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
| `GET /challenges/history` | List the owner’s completed mini challenges. Completion itself syncs through `PUT /progress`. |
| `GET /rewards` | List unlocked rewards. |
| `POST /rewards/:rewardId/unlock` | Idempotently unlock a reward. |
| `GET /letters/revealed` | List revealed letters. |
| `POST /letters/:letterId/reveal` | Record a reveal once. |

The API uses parameterized PostgreSQL queries, UUID-owned records, DTO validation, a global rate limit, helmet headers, and CORS allowlisting. OpenAPI documentation is served at `/api/docs`. Couple data uses Prisma Client mapped to the existing PostgreSQL database; SQL migrations remain the migration authority to preserve the existing schema and records. Membership is derived from the authenticated JWT user, invitation codes are stored only as hashes, and one user can belong to one couple. The client writes to AsyncStorage immediately and retries cloud sync when the app becomes active or state changes; failed requests leave local progress usable. “Reset all progress” is queued offline and clears the authenticated user’s cloud progress transactionally when connectivity returns.

### Deployment notes

Deploy `backend/` to a Node hosting service, set the four backend environment values there, and run the migration release step. Configure its database-backed health probe against `/api/health`. Set the Expo public API URL in the EAS/Netlify build environment and rebuild the client. Neon credentials belong only in the API host’s secret store.
