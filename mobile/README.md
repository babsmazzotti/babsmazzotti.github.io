# EXPOSED mobile MVP

This branch contains the first real iOS/Android app skeleton for EXPOSED.

## What works in this milestone

- Requests photo-library permission.
- Finds the system Screenshot album automatically where the platform exposes it.
- Uses iOS smart albums and Android media albums.
- Falls back to screenshot-like filenames when an album cannot be identified.
- Counts detected screenshots.
- Builds a distributed sample of screenshot asset references.
- Handles limited photo-library access explicitly.
- Does not require the user to select photos one by one.

## Current stack

- Expo SDK 59
- React Native 0.89
- React 19.3
- expo-media-library 59

## Run locally

Requires Node 22.13+.

```bash
cd mobile
npm install
npx expo install --fix
npx expo start
```

For realistic permission testing, use a development build on a physical iPhone or Android device rather than relying only on web/Expo Go.

## Important Android store note

Google Play restricts broad photo/video permissions to apps whose core functionality genuinely requires ongoing or broad media-library access. EXPOSED's core feature is automatic Screenshot-library analysis, so the permission request must be documented clearly in the Play Console and privacy disclosures.

## Next milestone

Add on-device screenshot classification and generate the first real Wrapped from the automatically discovered album.
