# Android testing APK

This repository includes a Capacitor 7 Android project (`com.silaiguru.app`, minimum Android 6 / API 23) and `.github/workflows/android-apk.yml`.

## Build

Use Node 22, JDK 21 and Android SDK platform/build-tools 35. Install SDK licenses, then:

```sh
npm ci
npm run android:apk
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`.

The GitHub workflow runs tests, builds the web app, syncs Capacitor assets, assembles a debug-signed APK, verifies its signature with apksigner, publishes an artifact and creates a public prerelease with the APK and SHA256 checksum. No production signing key is checked in. Builds on separate fresh runners can use different debug keys; uninstalling an older testing app may be required, which removes its local data. Export records before uninstalling.

## Device-only mode

The APK packages the web app locally. It does not depend on a temporary Arena preview URL. Capacitor Preferences stores measurement profiles, pattern inputs, projects, progress, customer/order records and lessons in the app's device sandbox. The workspace is labeled **Device studio**, not an authenticated cloud account. There are no cloud sign-in credentials and no AI connection in this build. The browser version continues to use the authenticated server API unchanged.

Preferences are **not an encrypted customer-data vault**. Avoid sensitive real customer records until device security and encryption have been reviewed. Android backup is disabled, and clearing app data/uninstalling removes local records. JSON export is available. No automatic cloud backup or synchronization is claimed.

PDF/SVG/JSON exports are written to app-private cache and opened with the Android share sheet, rather than relying on unsupported WebView blob downloads. Export destinations depend on installed Android apps.

## Testing boundary

Web build, deterministic tests and native project synchronization can be checked locally. APK assembly and signature verification run in GitHub Actions. Installing, rotating, backgrounding and resuming the app, native share-sheet exports, accessibility, file picking and physical print scaling need real-device testing. A debug APK is not a Play Store release or a production-security certification.

## Current revision: blouse-only Hindi app

The active web entry now renders only the Hindi blouse selector. Android versionCode is 2 and versionName is `0.2.0-blouse-testing`. The new storage adapter is `src/blouse/storage.ts` with its own versioned key. Old native record storage is retained but not surfaced or migrated. No backend is called by the active app. The older build instructions and device-storage cautions still apply, but the previous skirt/business/chat screens are not exposed.

## Cutting-guide update

Version code 3 (`0.3.0-blouse-cutting-testing`) adds the Hindi cutting-guide and measured single-layer placement tools. The same storage keys and app ID are retained. This source revision needs its own successful CI build; the older version-code-2 APK does not contain cutting layouts. Real Android interaction/printing is not verified by web tests.
