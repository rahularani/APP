# Raksha AI - Silent Emergency Response System

**Your Safety, Powered by AI**

Raksha AI is a mobile emergency response application that enables users to silently trigger SOS alerts to emergency contacts and guardians through multiple detection methods.

---

## Features

### Emergency Detection Methods
- 🔴 **Manual SOS Button** - Quick tap emergency trigger
- 🔊 **Volume Button Pattern** - Up→Up→Down sequence (works when app is open)
- 🎤 **Voice Code Word** - Speak custom emergency phrase (works when screen is on)
- 📳 **Shake Detection** - Vigorous shake 3 times (works in background with screen locked!) ⭐

### Core Features
- 📍 **Real-time Location Tracking** - GPS tracking with foreground service
- 📱 **SMS Notifications** - Automatic SMS to emergency contacts via Twilio
- 👥 **Emergency Contacts** - Manage trusted contact list
- 🛡️ **Guardian Mode** - Link parent/child accounts for real-time alerts
- 📜 **Emergency History** - View past emergency events
- 🎨 **Dark/Light Mode** - Adaptive UI theme
- 🔐 **Secure Authentication** - Firebase Authentication

---

## Tech Stack

- **Framework**: React Native (Expo SDK 54)
- **Backend**: Firebase (Firestore, Authentication, Cloud Functions)
- **SMS**: Twilio REST API
- **Voice Recognition**: Sarvam AI Speech-to-Text API
- **Maps**: Google Maps
- **Build System**: EAS Build

---

## Prerequisites

- Node.js 18+
- npm or yarn
- Expo account
- Firebase project
- Twilio account
- Sarvam AI API key

---

## Installation

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd raksha-ai
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```env
# Firebase
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Sarvam AI (Voice Recognition)
EXPO_PUBLIC_SARVAM_API_KEY=your_sarvam_api_key

# Twilio (SMS)
EXPO_PUBLIC_TWILIO_ACCOUNT_SID=your_account_sid
EXPO_PUBLIC_TWILIO_AUTH_TOKEN=your_auth_token
EXPO_PUBLIC_TWILIO_PHONE_NUMBER=+1234567890
```

### 4. Setup Firebase Functions

```bash
cd functions
npm install
cd ..
```

### 5. Deploy Firebase Functions

```bash
firebase login
firebase use --add  # Select your Firebase project
firebase deploy --only functions
```

---

## Development

### Run on Expo Go (Limited - No Background Features)

```bash
npx expo start
```

**Note**: Guard Mode background features will NOT work in Expo Go.

### Build Development APK (Full Features)

```bash
# First time setup
eas build:configure

# Build APK
eas build --profile development --platform android
```

---

## Production Build

### Build Production APK

```bash
eas build --profile production-apk --platform android
```

This creates an optimized APK ready for distribution.

---

## Project Structure

```
raksha-ai/
├── assets/              # App icons, splash screens, images
├── functions/           # Firebase Cloud Functions
├── src/
│   ├── components/      # Reusable UI components
│   ├── constants/       # Theme and design system
│   ├── contexts/        # React contexts (Auth, Emergency, Guardian)
│   ├── firebase/        # Firebase configuration
│   ├── hooks/           # Custom React hooks
│   ├── navigation/      # Navigation setup
│   ├── screens/         # App screens
│   └── services/        # Core services
│       ├── audioService.js
│       ├── authService.js
│       ├── contactService.js
│       ├── emergencyService.js
│       ├── guardService.js        # Guard Mode orchestration
│       ├── guardianService.js     # Guardian alerts
│       ├── locationService.js     # GPS + foreground service
│       ├── notificationService.js # SMS via Twilio
│       ├── shakeService.js        # Shake detection ⭐
│       ├── speechService.js       # Voice recognition
│       └── volumeService.js       # Volume button pattern
├── .env                 # Environment variables (not in git)
├── .env.example         # Environment template
├── app.json             # Expo configuration
├── eas.json             # EAS Build configuration
├── firebase.json        # Firebase configuration
└── package.json         # Dependencies
```

---

## Key Services

### Guard Mode (`guardService.js`)
Orchestrates all detection methods and keeps app alive in background using foreground service.

### Shake Detection (`shakeService.js`)
Uses accelerometer to detect vigorous shaking. **This is the primary background trigger** as it works even with screen locked.

### Location Service (`locationService.js`)
Manages GPS tracking with foreground service notification: "🛡️ Guard Mode Active"

### Speech Service (`speechService.js`)
Continuous voice recognition using Sarvam AI. Records 2-second clips and checks for emergency words.

### Volume Service (`volumeService.js`)
Detects hardware volume button patterns. Works in foreground only (Android limitation).

---

## Testing

### Test Guard Mode Background Operation

1. **Build and install production APK** (not Expo Go!)
2. **Activate Guard Mode** from Home screen
3. **Check notification**: "🛡️ Guard Mode Active" should appear
4. **Press Home button** (don't swipe away)
5. **Test shake**: Vigorously shake phone 3 times within 2 seconds
6. **Expected**: SOS triggers, SMS sent to emergency contacts

### Test Individual Features

- **Volume SOS**: Open app → Enable Volume SOS → Press Up→Up→Down
- **Voice**: Open app → Enable Voice → Say "help me"
- **Manual**: Tap big red SOS button
- **Guardian Alert**: Link guardian account → Trigger SOS → Check guardian device

---

## Firestore Security Rules

Update your Firestore rules to allow guardian access:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /emergency_contacts/{contactId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
    
    match /emergency_events/{eventId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update: if request.auth != null;
    }
    
    match /location_updates/{updateId} {
      allow read, write: if request.auth != null;
    }
    
    match /guardians/{guardianId} {
      allow read: if request.auth != null && (
        resource.data.userId == request.auth.uid ||
        resource.data.guardianEmail == request.auth.token.email
      );
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

---

## Known Limitations

### Android Restrictions
- **Volume buttons**: Only work when app is in foreground (Android system limitation)
- **Voice recognition**: Pauses when screen is locked (Android security)
- **Force kill**: Swiping app away stops all detection (normal Android behavior)

### Workarounds
- **Shake detection** works in all states and is the recommended background trigger
- Keep Guard Mode notification visible
- Disable battery optimization for the app

---

## Troubleshooting

### Guard Mode Stops in Background

**Issue**: Detection stops after pressing Home button

**Solution**:
1. Check if notification "🛡️ Guard Mode Active" is visible
2. If no notification → You're using Expo Go (build APK instead)
3. Disable battery optimization: Settings → Apps → Raksha AI → Battery → Unrestricted
4. Don't swipe app away (force kill) - use Home button instead

### Shake Not Detecting

**Too Sensitive**: Increase `SHAKE_THRESHOLD` in `src/services/shakeService.js`  
**Not Sensitive Enough**: Decrease `SHAKE_THRESHOLD`

### SMS Not Sending

- Check Twilio credentials in `.env`
- Verify Twilio phone number is active
- Trial accounts can only send to verified numbers
- Check Firebase Functions logs: `firebase functions:log`

---

## Deployment

### Google Play Store

1. Build production AAB:
   ```bash
   eas build --profile production --platform android
   ```

2. Upload to Google Play Console
3. Complete store listing
4. Submit for review

---

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## License

[Your License Here]

---

## Support

For issues and questions:
- Create an issue on GitHub
- Email: [your-email@example.com]

---

## Acknowledgments

- **Expo** - React Native framework
- **Firebase** - Backend infrastructure
- **Twilio** - SMS delivery
- **Sarvam AI** - Voice recognition
- **React Native Community** - Various packages

---

**Built with ❤️ for emergency response and personal safety**
