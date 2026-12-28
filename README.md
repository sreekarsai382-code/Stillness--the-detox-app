# Stillness — Digital Detox & App Blocking Hub (Native Kotlin Android Edition)

**Stillness** is a calm digital detox hub and **100% native Kotlin + Jetpack Compose Android SDK** application designed to interrupt compulsive scrolling, enforce daily app limits, guide mindful breathing pauses, and optionally sync rules across Android and web using **Google Sign-In**.

> **Transparency Note:** This application—its Jetpack Compose UI, native Kotlin Android SDK blocking services, real-time PCM audio synthesis engine, Firebase Google Sign-In & Firestore sync layer, and companion React web preview—was designed and written by AI (**Google AI Studio / Gemini**) based on iterative feature planning and feedback from the repository owner.

---

## What Changed — Migration from Web/Capacitor v1 to Native Kotlin Android SDK v2

Earlier releases of Stillness wrapped a React/TypeScript web bundle inside an Android Capacitor WebView with thin Java hooks. **v2 is a full native Kotlin rewrite on the Android SDK** (`android/`) paired with **Google Sign-In + Firestore cloud backup**, while keeping a clean live web preview at the repository root.

| Area | Previous Version (v1 Web + Capacitor) | New Edition (v2 Native Kotlin + Android SDK) |
| :--- | :--- | :--- |
| **Android Language & UI** | HTML/CSS/TypeScript inside `BridgeActivity` WebView + 5 Java files | **100% Kotlin 2.0 + Jetpack Compose + Material 3** (`MainActivity.kt`, 6 native Compose screens, OLED & daylight themes) |
| **Android Build & SDK** | Capacitor 7 Gradle subprojects + `assets/public` web bundle copy | Standalone Gradle 8.11 / AGP 8.7.2 module targeting **Android SDK 35** (`minSdk 24`, zero WebView runtime overhead) |
| **App Blocking & Intercept** | Java `StillnessAccessibilityService` + XML/DOM overlay | Native Kotlin `StillnessAccessibilityService`, `UsageStatsManager` daily foreground minutes query, and Jetpack Compose `InterceptActivity` with animated breathing ring |
| **Ambient Soundscapes** | Browser Web Audio API only | Native Android `AudioTrack` **44.1 kHz stereo PCM synthesizer** (`CalmAudioEngine.kt`) generating Rain, Forest wind, and 2.5 Hz Binaural delta waves synchronized to 4-7-8 breath phases |
| **Account & Cloud Sync** | Browser `localStorage` & Java `SharedPreferences` only | **Google Sign-In** (Android Credential Manager + Web Google Popup via Firebase Auth) with owner-scoped **Firestore** workspace sync across Android and web, plus full local-first fallback |
| **Shortcuts & Persistence** | Web manifest shortcuts + Capacitor bridge | Native Android launcher shortcuts (`Focus`, `Breathe`, `Urge Wave` in `shortcuts.xml`) + reactive Kotlin `StateFlow` & `SharedPreferences` |

---

## Key Features (All 6 Native Compose Tabs + Web Preview)

1. **Home Sanctuary & Focus Sessions**
   - Daily screen-time budget ring, active shield summary, urge deflections, quiet streak tracker, OLED **Focus Sanctuary** countdown timer with native ambient audio, and a **Google Account** sync card.
2. **Research Hub**
   - Pattern teardowns of 7 real digital wellbeing apps (Opal, one sec, ScreenZen, Jomo, Freedom, Forest, Clearspace) with 1-tap preset application into **Blocking Admin**.
3. **Blocking Admin & Strict Lock**
   - Direct Android permission setup cards (**Usage Access**, **Accessibility Shield**, **Display Over Apps**), per-app daily minute & open caps, escalating pause delays, domain blocker, weekday/time-window **Recurring Schedules**, and **Strict Lock** enforcement.
4. **Detox Toolkit & Breath-Synced Audio**
   - **Opening Delay** timer, **4-7-8 Breathing Ritual** with breath-synchronized soundscapes, **90s Clinical Urge Surfing** curve with trigger tagging & offline swaps, **Intention Check**, and **Grayscale Lab**.
5. **Analytics & Digital Sunset**
   - Weekly screen vs. focus bar charts, trigger breakdown, intercept log, evening **Digital Sunset** dusk dimming + monochrome scrim, and evening soundscape controls.
6. **Mobile UI Atlas**
   - Searchable 50-screen digital detox UI pattern library across 8 journeys.

---

## Tech Stack

- **Native Android App (`android/`):** Kotlin `2.0.21`, Jetpack Compose BOM `2024.10.01`, Material 3, Android SDK `35` (`minSdk 24`), `AudioTrack` PCM synth, `AccessibilityService`, `UsageStatsManager`, Firebase Auth + Firestore (`33.7.0`), Android Credential Manager (`1.3.0`)
- **Cloud Auth & Rules:** Firebase Authentication (**Google Sign-In**), Enterprise Cloud Firestore, hardened zero-trust `firestore.rules` (owner-only isolation + Master Gate)
- **Web Preview (`src/`):** React 19, TypeScript, Vite 8, Tailwind CSS v4, Firebase JS SDK, `vite-plugin-pwa`

---

## Building & Installing the Kotlin Android APK

See [`ANDROID_INSTALL.md`](./ANDROID_INSTALL.md) for the complete Android Studio, USB cable (`adb install`), and Google Sign-In debug SHA-1 walkthrough.

```bash
# Run the web preview locally
npm install
npm run dev

# Build the native Kotlin Android APK (on a machine with Android SDK)
cd android
./gradlew assembleDebug
adb install app/build/outputs/apk/debug/app-debug.apk
```

---

## Privacy

Stillness works **local-first** without requiring sign-in (`SharedPreferences` on Android, `localStorage` on web). When you optionally sign in with **Google**, your workspace settings and focus logs sync privately to `/users/{uid}/workspace/primary` under strict owner-only Firestore rules (`firestore.rules`). The Android `AccessibilityService` sets `canRetrieveWindowContent="false"`—it only reads foreground package names to trigger your configured pause screen and never reads screen text, messages, or passwords.
