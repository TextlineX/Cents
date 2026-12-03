# Cents

<p align="center">
  <img src="src/assets/brand/cents.svg" width="96" alt="Cents app icon">
</p>

<p align="center">A local-first currency converter for Android and the web.</p>

<p align="center">
  <a href="https://github.com/TextlineX/Cents/actions/workflows/android-release.yml">
    <img src="https://github.com/TextlineX/Cents/actions/workflows/android-release.yml/badge.svg" alt="Android Release">
  </a>
  <a href="https://github.com/TextlineX/Cents/releases">
    <img src="https://img.shields.io/github/v/release/TextlineX/Cents" alt="Latest release">
  </a>
  <a href="https://github.com/TextlineX/Cents/commits/main">
    <img src="https://img.shields.io/github/last-commit/TextlineX/Cents" alt="Last commit">
  </a>
</p>

## Overview

Cents is a focused currency conversion app built around fast editing, readable cards,
local persistence, and a native-feeling Android wrapper. It keeps conversion state and
cached rates locally, so the interface remains useful when the network is unavailable.

There is no separate backend or account system. Android releases are signed, split by
ABI, and published as APK files rather than AAB files.

## Screenshots

| Main view                                                        | Swipe-to-delete                                                          |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Cents main view](qa/offline/screenshots/revised-test-main.png) | ![Swipe-to-delete action](qa/offline/screenshots/revised-test-swipe.png) |

| Settings                                                            | Currency picker                                                    |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Cents settings](qa/offline/screenshots/revised-test-settings.png) | ![Currency picker](qa/offline/screenshots/revised-test-picker.png) |

Additional states are available in [`qa/offline/screenshots`](qa/offline/screenshots).

## Features

- Multi-currency conversion with precise decimal arithmetic.
- Real exchange-rate requests through Frankfurter V2.
- Local-first preferences and cached rates.
- Circular local SVG flags with a generic fallback for non-national currencies.
- Tap editing, long-press sorting, swipe-to-delete, and touch feedback.
- Light, dark, and system themes.
- English and Simplified Chinese translations.
- Configurable decimal places from 0 to 8.
- Optional native haptic feedback.
- Signed APKs for `arm64-v8a`, `armeabi-v7a`, `x86_64`, and `x86`.

## Technology

| Area    | Choice                                    |
| ------- | ----------------------------------------- |
| UI      | Vue 3 + TypeScript                        |
| Build   | Vite                                      |
| Styling | Tailwind CSS + custom CSS                 |
| Motion  | Motion for Vue + CSS transitions          |
| State   | Vue composables + Capacitor Preferences   |
| Data    | Local exchange-rate provider boundary     |
| Math    | Decimal.js                                |
| Native  | Capacitor 9, Android SDK 36, Java 21      |
| Testing | Vitest, TypeScript, Vite production build |

## Development

Requirements: Node.js 24+, npm, an Android SDK for native builds, and Java 21.

```bash
npm ci
npm run dev
```

Open `http://localhost:4173` when Vite reports the local development URL.

```bash
npm test
npm run build
```

## Android development build

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The Android application ID is `com.textline.cents`. Native integration details are in
[`docs/ANDROID.md`](docs/ANDROID.md).

## Release process

The release workflow is triggered by semantic version tags matching `v*.*.*`. It runs
tests, builds the web application, synchronizes Capacitor, signs four ABI-specific APKs,
and creates a GitHub Release with generated notes.

```bash
git tag v1.0.1
git push origin v1.0.1
```

Signing configuration and required repository secrets are documented in
[`docs/RELEASE.md`](docs/RELEASE.md). The workflow does not build an AAB.

## Data and offline behavior

- Provider: [Frankfurter V2](https://api.frankfurter.dev/v2/rates)
- Base-rate normalization: USD
- Browser persistence: `localStorage`
- Android persistence: Capacitor Preferences
- Flags: local SVG assets from Circle Flags, included in the build
- Offline behavior: retain the last successful rate snapshot and show an unavailable state
  when no usable data is cached

## Project structure

```text
src/
├── components/       Reusable UI and interaction components
├── composables/      Preferences, rates, and gesture state
├── constants/        Currency catalog and translations
├── data/             Exchange-rate providers
├── services/         Native feedback helpers
├── utils/            Decimal conversion and formatting
├── App.vue           Application shell
└── styles.css        Shared visual system
android/              Capacitor Android project
docs/                 Android, QA, and release documentation
qa/                   Offline fixtures and acceptance screenshots
```

## License

The repository currently does not declare a root project license. Flag assets retain the
license notice shipped with their source package in
[`src/assets/flags/LICENSE.md`](src/assets/flags/LICENSE.md).
