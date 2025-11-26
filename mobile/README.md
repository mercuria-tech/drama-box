# DramaBox Mobile App

React Native mobile application for DramaBox streaming platform with crypto rewards.

## Tech Stack

- **Framework:** React Native 0.72+ with TypeScript
- **Navigation:** React Navigation v6
- **State Management:** Redux Toolkit
- **Video Player:** react-native-video
- **API Client:** Axios
- **Blockchain:** ethers.js
- **Internationalization:** i18next (fa/tr/ar/en with RTL support)
- **Storage:** AsyncStorage

## Project Structure

```
mobile/
├── src/
│   ├── screens/          # Screen components
│   │   ├── auth/         # Login, Register, Onboarding
│   │   ├── main/         # Home, Search, Wallet, Profile
│   │   └── content/      # Series, Episodes, Video Player
│   ├── components/       # Reusable components
│   ├── services/         # API services
│   │   ├── api/         # API clients
│   │   └── i18n/        # Internationalization
│   ├── store/           # Redux store
│   │   └── slices/      # Redux slices
│   ├── navigation/      # Navigation setup
│   ├── utils/           # Utility functions
│   └── types/           # TypeScript types
├── android/             # Android native code
└── ios/                 # iOS native code
```

## Setup

### Prerequisites

- Node.js 18+
- React Native CLI
- Android Studio (for Android)
- Xcode (for iOS)
- CocoaPods (for iOS)

### Installation

1. Install dependencies:
```bash
npm install
```

2. For iOS, install pods:
```bash
cd ios && pod install && cd ..
```

3. Update API base URL in `src/services/api/apiClient.ts`:
```typescript
const API_BASE_URL = 'http://your-backend-url/api/v1';
```

## Development

### Run on Android
```bash
npm run android
```

### Run on iOS
```bash
npm run ios
```

### Start Metro bundler
```bash
npm start
```

## Features

### Authentication
- Email/phone registration
- Login with JWT
- Auto-generate crypto wallet
- Onboarding flow

### Content Discovery
- Browse series with filters
- Search functionality
- Featured content
- Multi-language support (Farsi, Turkish, Arabic, English)
- RTL layout for Farsi and Arabic

### Video Player
- Vertical video playback
- Resume from last position
- Subtitle support
- Next episode auto-play
- Watch tracking every 30 seconds

### Watch & Earn
- Real-time crypto earnings counter
- Daily earning caps
- Anti-cheat measures

### Monetization
- Coin packages (regional pricing)
- Episode unlocking with coins
- Payment gateway integration
- Subscription plans

### Wallet
- Coins balance
- USDT crypto balance
- Transaction history
- Claim USDT rewards

### Profile
- Watch history
- User stats
- Settings

## Environment Variables

Create a `.env` file (optional):
```
API_BASE_URL=http://localhost:4000/api/v1
```

## Building

### Android
```bash
cd android && ./gradlew assembleRelease
```

### iOS
```bash
cd ios && xcodebuild -workspace DramaBoxMobile.xcworkspace -scheme DramaBoxMobile -configuration Release
```

## License

ISC

