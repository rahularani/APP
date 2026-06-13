# Raksha AI — App Status Report
_Last updated: June 2026_

---

## Files Cleaned Up

The following files were removed as they were redundant or stale:

| Removed | Reason |
|---|---|
| `fix-and-run.sh` | One-off debug/cache script |
| `RUN_APP.sh` | Duplicate of `run.sh` |
| `CHECK_INSTALLATION.sh` | Referenced non-existent doc files |
| `TROUBLESHOOTING.md` | Generic scaffolding doc |
| `QUICK_REFERENCE.md` | Redundant with README |
| `START_HERE.md` | Hackathon navigation doc |
| `V2_SPONSOR_FEATURES.md` | Hackathon planning doc |
| `src/assets/` | Empty folder |

---

## ✅ Working Features

### Authentication
- Register with email + password ✅
- Login / Logout ✅
- Auth state persistence via Firebase ✅
- User profile stored in Firestore ✅

### Emergency Contacts
- Add emergency contact (name, phone, email, relationship) ✅
- Edit contact ✅
- Delete contact ✅
- List all contacts ✅

### SOS / Emergency Flow
- Manual SOS button (activate + end) ✅
- Creates `emergency_events` document in Firestore ✅
- Notifies emergency contacts (console log + local notification in dev build) ✅
- Emergency history list ✅
- Emergency event details screen ✅

### Location
- Foreground location permissions ✅
- Get current location ✅
- Location stored on SOS activation ✅
- `calculateDistance` utility ✅

### Audio Recording
- Request microphone permissions ✅
- Start / stop recording via `expo-av` ✅
- Upload recording to Firebase Storage on SOS end ✅

### UI / Theme
- Light and dark mode ✅
- Theme persisted in AsyncStorage ✅
- Toggle in Settings screen ✅
- All 4 components (Button, Card, Input, LoadingScreen) ✅

### Navigation
- Auth flow (Login → Register) ✅
- Main flow (Home, Contacts, History, Settings) ✅
- Stack navigators for Contacts and History sub-screens ✅

### Settings
- Update emergency code word ✅
- Update location update frequency ✅
- Saved to Firestore ✅

---

## ⚠️ Partially Working / Limited in Expo Go

| Feature | Status | Reason |
|---|---|---|
| Push notifications | ⚠️ Disabled in Expo Go | SDK 53+ dropped support. Works in a Dev Build. |
| Background location tracking | ⚠️ Limited in Expo Go | `expo-task-manager` background tasks need a Dev Build |
| Local notifications on SOS | ⚠️ Skipped in Expo Go | Guarded by `isExpoGo` check, no crash |
| Foreground service notification | ⚠️ Android only | iOS shows no persistent notification during tracking |

---

## ❌ Not Yet Implemented (Simulated Only)

| Feature | Status | Notes |
|---|---|---|
| Voice code word detection | ❌ Simulated | `speechService.js` uses a `setInterval` placeholder. Real speech recognition needs `@react-native-voice/voice` or a custom native module. `expo-speech-recognition` is installed but not wired up. |
| Volume button SOS | ❌ Simulated | `volumeService.js` has no native module. Real detection requires overriding `onKeyDown` (Android) / `AVAudioSession` (iOS) — needs a native module or Dev Client plugin. |
| SMS / email alerts to contacts | ❌ Backend needed | `sendEmergencyAlert` only logs to console. Requires a backend (e.g., Twilio for SMS, SendGrid for email). |
| Live tracking web viewer | ❌ Not built | `generateTrackingLink` returns a URL that doesn't exist yet. Needs a separate web app. |

---

## 🐛 Known Issues / Bugs Fixed in This Session

| Bug | Fix Applied |
|---|---|
| `expo-notifications` crash in Expo Go | All Notification API calls guarded by `isExpoGo`; uses dynamic `import()` so Metro doesn't evaluate them at load time |
| `expo-file-system` missing from `package.json` | Removed unused import from `audioService.js` |
| `TaskManager.defineTask` inside a function | Moved to top level in `locationService.js` — required by Expo background tasks |
| `expo-notifications` raw import in `permissions.js` | Replaced with dynamic `import()` guarded by `isExpoGo` |

---

## 🔧 Known Issues Still Open

| Issue | Impact | Fix Needed |
|---|---|---|
| Firestore composite index missing | `getEmergencyHistory` and `getLocationUpdates` queries (orderBy + where) will throw on first run | Go to Firebase Console → Firestore → Indexes → create composite index for `emergency_events (userId ASC, startTime DESC)` and `location_updates (emergencyId ASC, timestamp ASC)` |
| Firebase credentials in source code | Security risk — API key visible in `config.js` | Move to `.env` file using `expo-constants` + `app.config.js` |
| `useTheme` not in Context | `setTheme` in Settings updates that screen only; other screens re-render on system change, not on manual toggle | Wrap `useTheme` logic in a `ThemeContext` and provide it from `App.js` |
| `expo-speech-recognition` unused | Package installed but never imported — adds bundle weight | Either wire it up to `speechService.js` or remove from `package.json` |

---

## 📦 Dependencies Status

| Package | Used | Status |
|---|---|---|
| `expo-av` | audioService, speechService | ✅ |
| `expo-location` | locationService, permissions | ✅ |
| `expo-task-manager` | locationService | ✅ |
| `expo-notifications` | notificationService | ✅ (guarded) |
| `expo-device` | notificationService | ✅ |
| `expo-constants` | notificationService, permissions | ✅ |
| `firebase` | all services | ✅ |
| `@react-navigation/*` | all navigation | ✅ |
| `@react-native-async-storage/async-storage` | useTheme | ✅ |
| `react-native-gesture-handler` | App.js | ✅ |
| `react-native-safe-area-context` | App.js | ✅ |
| `react-native-screens` | navigation | ✅ |
| `react-native-maps` | EventDetailsScreen import | ⚠️ Imported but map not rendered yet |
| `expo-speech-recognition` | nowhere | ❌ Installed, unused |

---

## 🚀 To Run the App

```bash
# Start with cleared cache (recommended after any change)
npx expo start -c

# Then scan QR with Expo Go on your phone
```

## 🏗️ To Get Full Features (Push Notifications, Background Location, Volume SOS)

```bash
npx expo install expo-dev-client
eas build:configure
eas build --platform android --profile development
# Install the generated APK on your device
```
