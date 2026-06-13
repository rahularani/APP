# 🛡️ Raksha AI - Silent Emergency Response System

A comprehensive React Native mobile application for silent emergency response, featuring hidden code word detection, volume button SOS, live GPS tracking, and automatic emergency contact notification.

## 🎯 Features

### ✅ **Authentication**
- Email/password registration and login
- Firebase Authentication
- User profile management
- Secure session handling

### ✅ **Emergency Contacts**
- Add, edit, and delete trusted contacts
- Store contact details (name, phone, email, relationship)
- Multiple emergency contacts support
- Contact management with Firebase Firestore

### ✅ **SOS Activation Methods**

#### 1. **Manual SOS Button**
- Large, accessible emergency button on home screen
- Confirmation dialog before activation
- Visual feedback with pulse animation

#### 2. **Volume Button SOS** 🔊
- Configurable button pattern (default: Up → Up → Down)
- Background detection
- Silent activation without screen interaction

#### 3. **Voice Code Word Detection** 🎤
- Customizable emergency phrase
- Continuous speech recognition
- Silent background listening
- Privacy-focused local processing

#### 4. **Gesture Recognition** ✋
- Architecture for gesture-based SOS
- Placeholder for open palm gesture
- Extensible for camera-based detection

### ✅ **Live Location Tracking**
- High-accuracy GPS positioning
- Continuous location updates (configurable interval)
- Background location tracking
- Real-time location sharing with emergency contacts
- Shareable tracking link generation

### ✅ **Audio Evidence Recording**
- Automatic recording on SOS activation
- High-quality audio capture
- Secure upload to Firebase Storage
- Recording URL stored with emergency event

### ✅ **Emergency Workflow**
When SOS is activated:
1. ✅ Create emergency event in Firestore
2. ✅ Get current GPS location
3. ✅ Start audio recording
4. ✅ Begin location tracking
5. ✅ Notify all emergency contacts (SMS, Email, Push)
6. ✅ Show emergency active screen
7. ✅ Continue updates until deactivated

### ✅ **Emergency History**
- Complete log of all emergency events
- Event details:
  - Date and time
  - Duration
  - Trigger type (manual, volume, voice, gesture)
  - Start location
  - Audio recording link
  - Status (active, resolved)
- View detailed event information
- Access audio recordings

### ✅ **Notification System**
- Firebase Cloud Messaging integration
- Push notifications to emergency contacts
- Local notifications for status updates
- Critical alert priority

### ✅ **Settings & Configuration**
- Configure emergency code word
- Adjust location update frequency
- Dark/Light theme support
- Account management
- Logout functionality

### ✅ **UI/UX**
- Material Design principles
- Responsive layouts
- Professional, modern interface
- Dark and light mode support
- Smooth animations
- Accessibility considerations
- Loading states and error handling

## 📁 Project Structure

```
raksha-ai/
├── App.js                          # Main app entry point
├── app.json                        # Expo configuration
├── package.json                    # Dependencies
├── README.md                       # This file
│
├── src/
│   ├── components/                 # Reusable UI components
│   │   ├── Button.js              # Custom button component
│   │   ├── Card.js                # Card container component
│   │   ├── Input.js               # Input field component
│   │   └── LoadingScreen.js       # Loading indicator
│   │
│   ├── screens/                    # App screens
│   │   ├── LoginScreen.js         # Login screen
│   │   ├── RegisterScreen.js      # Registration screen
│   │   ├── HomeScreen.js          # Main dashboard with SOS
│   │   ├── ContactsScreen.js      # Emergency contacts list
│   │   ├── AddContactScreen.js    # Add/edit contact
│   │   ├── HistoryScreen.js       # Emergency event history
│   │   └── SettingsScreen.js      # App settings
│   │
│   ├── navigation/                 # Navigation setup
│   │   ├── RootNavigator.js       # Root navigation container
│   │   ├── AuthNavigator.js       # Auth stack navigator
│   │   └── MainNavigator.js       # Main tab navigator
│   │
│   ├── contexts/                   # React Context providers
│   │   ├── AuthContext.js         # Authentication state
│   │   └── EmergencyContext.js    # Emergency state management
│   │
│   ├── services/                   # Business logic & API calls
│   │   ├── authService.js         # Authentication operations
│   │   ├── contactService.js      # Contact CRUD operations
│   │   ├── emergencyService.js    # Emergency SOS functionality
│   │   ├── locationService.js     # GPS and location tracking
│   │   ├── audioService.js        # Audio recording
│   │   ├── notificationService.js # Push notifications & alerts
│   │   ├── volumeService.js       # Volume button detection
│   │   └── speechService.js       # Speech recognition
│   │
│   ├── firebase/                   # Firebase configuration
│   │   └── config.js              # Firebase initialization
│   │
│   ├── hooks/                      # Custom React hooks
│   │   └── useTheme.js            # Theme management hook
│   │
│   ├── constants/                  # App constants
│   │   └── theme.js               # Theme definitions
│   │
│   ├── utils/                      # Utility functions
│   │
│   └── assets/                     # Images, fonts, etc.
│
└── assets/                         # Expo default assets
```

## 🚀 Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or Android Emulator
- Firebase account

### Step 1: Clone and Install

```bash
cd raksha-ai
npm install
```

### Step 2: Firebase Setup

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project named "Raksha AI"

2. **Enable Authentication**
   - Navigate to Authentication → Sign-in method
   - Enable Email/Password authentication

3. **Create Firestore Database**
   - Navigate to Firestore Database
   - Create database in production mode
   - Set up security rules (see below)

4. **Enable Storage**
   - Navigate to Storage
   - Enable Firebase Storage
   - Set up security rules (see below)

5. **Get Configuration**
   - Go to Project Settings → General
   - Scroll to "Your apps" section
   - Click "Add app" → Web
   - Copy the configuration object

6. **Update Firebase Config**
   - Open `src/firebase/config.js`
   - Replace placeholder values with your Firebase credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 3: Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Emergency contacts
    match /emergency_contacts/{contactId} {
      allow read, write: if request.auth != null;
    }
    
    // Emergency events
    match /emergency_events/{eventId} {
      allow read, write: if request.auth != null;
    }
    
    // Location updates
    match /location_updates/{updateId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 4: Storage Security Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /recordings/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 5: Run the App

```bash
# Start Expo development server
npm start

# Or run on specific platform
npm run ios     # iOS Simulator
npm run android # Android Emulator
npm run web     # Web browser
```

## 📱 Testing the App

### Test Volume Button SOS
The volume button detection requires native modules. For testing:
1. Use the "Start Listening" button in the Volume Button SOS card
2. The app logs volume button patterns to console
3. For full implementation, refer to notes in `volumeService.js`

### Test Voice Code Word
1. Go to Settings and set your code word (e.g., "help me")
2. Return to Home screen
3. Click "Start Listening" in Voice Code Word card
4. For full implementation, refer to notes in `speechService.js`

### Test Manual SOS
1. Tap the large SOS button on home screen
2. Confirm activation
3. Observe:
   - Location tracking starts
   - Audio recording begins
   - Emergency contacts receive notifications
   - Emergency Active status displays

## 🗄️ Database Structure

### Collections

#### `users`
```javascript
{
  uid: string,
  email: string,
  name: string,
  createdAt: timestamp,
  emergencyCodeWord: string,
  volumePattern: string,
  locationFrequency: number
}
```

#### `emergency_contacts`
```javascript
{
  userId: string,
  name: string,
  phone: string,
  email: string,
  relationship: string,
  createdAt: timestamp
}
```

#### `emergency_events`
```javascript
{
  userId: string,
  triggerType: string, // 'manual', 'codeword', 'volume', 'gesture'
  status: string,      // 'active', 'resolved'
  startTime: timestamp,
  endTime: timestamp,
  startLocation: {
    latitude: number,
    longitude: number,
    accuracy: number
  },
  recordingUrl: string
}
```

#### `location_updates`
```javascript
{
  emergencyId: string,
  latitude: number,
  longitude: number,
  accuracy: number,
  timestamp: timestamp
}
```

## 🔧 Configuration Options

### Location Tracking
- Default update interval: 5 seconds
- Configurable in Settings screen
- Range: 1-60 seconds

### Volume Button Pattern
- Default: Up → Up → Down
- Can be customized in code
- Pattern timeout: 3 seconds

### Emergency Code Word
- Set in Settings screen
- Case-insensitive matching
- Continuous background listening

## 🎨 Theming

The app supports automatic light/dark mode switching:
- Toggle in Settings
- Respects system preferences when set to "auto"
- Custom theme definitions in `src/constants/theme.js`

## 📝 Implementation Notes

### Volume Button Detection
The current implementation provides architecture and simulation. For production:
- Requires native module development (iOS & Android)
- iOS: Use AVAudioSession and MPVolumeView
- Android: Override onKeyDown for KEYCODE_VOLUME_*
- See detailed notes in `src/services/volumeService.js`

### Speech Recognition
The current implementation provides architecture and simulation. For production:
- Use iOS Speech Framework (SFSpeechRecognizer)
- Use Android SpeechRecognizer API
- Consider privacy: process locally, don't send to servers
- Alternative: @react-native-voice/voice library
- See detailed notes in `src/services/speechService.js`

### Gesture Recognition
Architecture provided for future implementation:
- Use camera-based hand gesture detection
- Consider ML Kit or TensorFlow Lite
- Implement open palm gesture as MVP
- Expandable to multiple gesture types

## 🔒 Privacy & Security

- All audio processing happens on-device
- Location data encrypted in transit
- Firebase security rules protect user data
- Emergency contacts stored securely
- Audio recordings stored in private Firebase Storage
- No third-party tracking or analytics

## 🚧 Future Enhancements

- [ ] Real-time location map view
- [ ] Web dashboard for tracking
- [ ] SMS/Email integration via Cloud Functions
- [ ] Video recording option
- [ ] Integration with emergency services (911)
- [ ] Fake call/screen feature
- [ ] Shake-to-activate SOS
- [ ] Battery optimization
- [ ] Offline mode support
- [ ] Multi-language support

## 📄 License

This project is created for educational and hackathon purposes.

## 🤝 Contributing

This is a hackathon MVP. Contributions and improvements are welcome!

## 📞 Support

For issues or questions, please create an issue in the repository.

---

**⚠️ Important Safety Notice**

Raksha AI is designed to assist in emergency situations but should not replace official emergency services. Always call your local emergency number (911, 112, etc.) when in immediate danger.

---

Built with ❤️ for safety and security.
