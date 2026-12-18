# ClassBerry Mobile App Setup

ClassBerry uses Capacitor to package the existing React + Vite app for Android and iOS. The website remains the shared codebase.

## Requirements

- Node.js 22 or newer
- Android: Android Studio 2025.2.1 or newer and an Android SDK (API 24+)
- iOS: macOS with Xcode 26 or newer

## First-time setup

Run these commands from the repository root:

```bash
npm install
npm run build
npx cap add android
npx cap add ios
npx cap sync
```

Only run `npx cap add ios` on a Mac with Xcode installed. On Windows, create and test the Android project first.

## Open the native projects

```bash
npm run cap:android
npm run cap:ios
```

The Android command opens Android Studio. The iOS command opens the Xcode project and must be run on macOS.

## After changing the web app

```bash
npm run build
npm run cap:sync
```

Then run the app again from Android Studio or Xcode.

## App identity

- Display name: ClassBerry
- Android/iOS bundle identifier: `com.classberry.app`
- Web build directory: `dist`

The native Android and iOS project folders are generated locally by Capacitor and should be committed to Git after the first successful platform setup.
