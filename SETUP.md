# 🚀 Raksha AI - Quick Setup & Run Guide

## ⚡ Quick Start (5 Minutes)

### Prerequisites
- Node.js installed
- Expo Go app on your phone (optional)
- Firebase account (free)

---

## Step 1: Setup Firebase (15 minutes)

### 1.1 Create Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Name it "Raksha AI"
4. Click through and create

### 1.2 Enable Authentication
1. Click "Authentication" in sidebar
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password"
5. Click "Save"

### 1.3 Create Firestore Database
1. Click "Firestore Database" in sidebar
2. Click "Create database"
3. Select "Start in production mode"
4. Choose location (us-central1)
5. Click "Enable"

### 1.4 Set Firestore Security Rules
1. Go to "Rules" tab
2. Replace with this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click "Publish"

### 1.5 Enable Storage
1. Click "Storage" in sidebar
2. Click "Get started"
3. Use default rules
4. Click "Done"

### 1.6 Get Firebase Config
1. Click gear icon ⚙️ → "Project settings"
2. Scroll to "Your apps"
3. Click Web icon `</>`
4. Register app: "Raksha AI Web"
5. Copy the `firebaseConfig` object

It looks like:
```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-app.firebaseapp.com",
  projectId: "your-app",
  storageBucket: "your-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### 1.7 Update Your App
1. Open `src/firebase/config.js`
2. Replace the firebaseConfig with your copied values
3. Save the file

---

## Step 2: Run the App

### Quick Fix (If you see asset errors)
```bash
# Run the fix script (clears all caches)
./fix-and-run.sh
```

### Option A: Run on Phone (Recommended)

```bash
# Start Expo
npm start
```

Then:
- Install "Expo Go" app on your phone (App Store/Play Store)
- Scan the QR code that appears in terminal
- App will open on your phone!

### Option B: Run on Simulator

**For iOS (Mac only):**
```bash
npm run ios
```

**For Android:**
```bash
npm run android
```

**For Web Browser:**
```bash
npm run web
```

---

## Step 3: Test the App

### Create Account
1. Click "Create Account"
2. Enter:
   - Name: Test User
   - Email: test@example.com
   - Password: Test123!
3. Click "Create Account"

### Add Emergency Contact
1. Go to "Contacts" tab
2. Click "Add Emergency Contact"
3. Enter:
   - Name: John Doe
   - Phone: +1234567890
   - Email: john@example.com
   - Relationship: Friend
4. Click "Add Contact"

### Test SOS
1. Go to "Home" tab
2. Tap the big red SOS button
3. Confirm activation
4. Watch:
   - ✅ Emergency activated
   - ✅ Location tracking starts
   - ✅ Recording begins
5. Tap "END EMERGENCY" when done

### Check History
1. Go to "History" tab
2. See your emergency event
3. Tap to view details

---

## 🎯 Common Issues

### "Unable to resolve asset" errors
**Fix**: 
```bash
./fix-and-run.sh
```
This clears all caches and restarts the app.

### "Firebase not connecting"
**Fix**: Check your firebaseConfig in `src/firebase/config.js` is correct

### "Permission denied"
**Fix**: 
1. Delete the app from device/simulator
2. Reinstall to trigger permissions again

### "Cannot start Metro bundler"
**Fix**:
```bash
npm start -- --clear
```

### "Module not found"
**Fix**:
```bash
rm -rf node_modules
npm install --legacy-peer-deps
```

---

## 📱 Features to Test

- [x] Login/Register
- [x] Add Emergency Contact
- [x] Manual SOS Button
- [x] Location Tracking
- [x] Audio Recording
- [x] Emergency History
- [x] Settings (Code word, Theme)
- [x] Dark/Light Mode

---

## 🎬 For Demo/Presentation

### 5-Minute Demo Script:

1. **Show Login** (30s)
   - "Secure authentication"

2. **Add Contact** (30s)
   - "Emergency contacts management"

3. **Trigger SOS** (2m)
   - "Multiple activation methods"
   - "Live location tracking"
   - "Audio evidence recording"

4. **Show History** (1m)
   - "Complete event logging"

5. **Settings** (1m)
   - "Customizable features"
   - "Dark mode support"

---

## 🔥 Firebase Quick Reference

Your Firebase Console links:
- **Dashboard**: https://console.firebase.google.com/project/YOUR_PROJECT_ID
- **Authentication**: Add `/authentication/users`
- **Firestore**: Add `/firestore/data`
- **Storage**: Add `/storage`

Replace `YOUR_PROJECT_ID` with your actual project ID.

---

## 🚀 Advanced: Build for Production

### Build APK (Android)
```bash
expo build:android
```

### Build IPA (iOS - requires Mac)
```bash
expo build:ios
```

### Using EAS (Recommended)
```bash
npm install -g eas-cli
eas build --platform android
eas build --platform ios
```

---

## 📊 Project Structure

```
raksha-ai/
├── App.js                    # Main entry
├── src/
│   ├── components/          # UI components
│   ├── screens/             # App screens
│   ├── services/            # Business logic
│   ├── navigation/          # Navigation
│   ├── contexts/            # State management
│   ├── firebase/            # Firebase config ⚠️ UPDATE THIS
│   ├── hooks/               # Custom hooks
│   ├── constants/           # Constants & theme
│   └── utils/               # Utilities
└── README.md                # Full documentation
```

---

## 🎯 V2.0 Sponsor Features (Next Update)

Check `V2_SPONSOR_FEATURES.md` for:
- Sarvam AI (Multilingual)
- Eleven Labs (Voice AI)
- Vultr (Cloud)
- Gemini (AI Intelligence)

---

## 💡 Quick Tips

1. **Clear Cache**: `npm start -- --clear` fixes most issues
2. **Reset App**: Delete and reinstall to reset permissions
3. **Check Logs**: Terminal shows all errors
4. **Firebase Rules**: Make sure they're published
5. **Phone Testing**: Always test on real device for location/audio

---

## 🆘 Need Help?

1. Check error in terminal
2. Verify Firebase config is correct
3. Make sure rules are published
4. Try clearing cache
5. Check README.md for detailed docs

---

## ✅ Verification Checklist

Before demo:
- [ ] Firebase configured
- [ ] App starts without errors
- [ ] Can create account
- [ ] Can add contact
- [ ] SOS button works
- [ ] Location updates
- [ ] Audio records
- [ ] History shows events
- [ ] Settings work
- [ ] Theme toggles

---

## 🎉 You're Ready!

**Total Setup Time**: 20 minutes  
**Time to First SOS**: 5 minutes after setup  
**Ready for Demo**: ✅ Yes

---

**Questions? Check README.md for full documentation**

**Good luck with your hackathon! 🏆**
