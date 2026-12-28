# Building & Installing Stillness (Native Kotlin APK via USB)

The `android/` folder is now a **100% native Kotlin + Jetpack Compose + Android SDK 35** project (`com.stillness.detox`) with zero WebView overhead, native `AudioTrack` sound synthesis, `UsageStatsManager`, `AccessibilityService`, `InterceptActivity`, and **Google Sign-In + Firestore sync**.

Because compiling `.apk` files and running `adb` over USB require Android SDK tools on your laptop, follow these steps locally:

## Prerequisites on Your Laptop
- **Android Studio** (Ladybug or newer, includes Android SDK 35, Gradle, and `adb`)
- **JDK 17** (bundled with Android Studio)
- Android phone with **Developer options → USB debugging** enabled

## Build & Install via USB Cable
1. Clone or export this repository onto your computer.
2. **Option A — Android Studio (easiest):**
   1. Open **Android Studio** → **Open** → select the `android/` folder directly (no `npm` or Capacitor sync needed for the Kotlin app).
   2. Wait for Gradle Sync to finish downloading Compose & Firebase dependencies.
   3. Connect your Android phone with a USB cable and accept **Allow USB debugging**.
   4. Select your phone in the device bar and press **Run ▶** (or **Build → Build Bundle(s) / APK(s) → Build APK(s)**).
3. **Option B — Terminal (`adb`):**
   ```bash
   cd android
   ./gradlew assembleDebug
   adb install app/build/outputs/apk/debug/app-debug.apk
   ```

## Enabling Google Sign-In on Debug Builds
Stillness uses Android **Credential Manager + Firebase Auth** pre-configured for project `ecstatic-abbey-l3x0l`.
- The **web preview** works with Google Sign-In immediately.
- For **native Android Credential Manager** to authorize your laptop's local debug keystore, add your laptop's debug SHA-1 fingerprint once in **Firebase Console → Project Settings (`ecstatic-abbey-l3x0l`) → Add Android app (`com.stillness.detox`)**:
  ```bash
  cd android
  ./gradlew signingReport
  ```
  Copy the `SHA1` under `Variant: debug` into Firebase Console.

## Enabling App Blocking on Your Phone
Open **Stillness** on your phone → tap **Block** in the bottom bar → enable:
1. **Usage Access** (reads today's foreground minutes per shielded app)
2. **Accessibility Shield** (detects shielded app launches without reading screen text)
3. **Display Over Apps** (presents the calm breathing pause screen over distracting apps)
