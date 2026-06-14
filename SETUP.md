# Quick Setup Guide

## Prerequisites
- Node.js 18+
- Firebase account
- Twilio account  
- Sarvam AI API key
- Expo account

## Setup Steps

### 1. Install Dependencies
```bash
npm install
cd functions && npm install && cd ..
```

### 2. Configure Environment
Copy `.env.example` to `.env` and add your credentials:
- Firebase credentials
- Twilio Account SID, Auth Token, Phone Number
- Sarvam AI API Key

### 3. Setup Firebase
```bash
firebase login
firebase use --add
firebase deploy --only functions
```

### 4. Update Firestore Rules
Copy rules from README.md to Firebase Console → Firestore → Rules

### 5. Build APK
```bash
eas login
eas build:configure
eas build --profile production-apk --platform android
```

### 6. Install & Test
- Download APK from build link
- Install on Android device
- Activate Guard Mode
- Test shake detection

## Important Notes
- ⚠️ Guard Mode only works in APK builds (not Expo Go)
- ✅ Shake detection is the primary background trigger
- ✅ Disable battery optimization for the app

See README.md for detailed information.
