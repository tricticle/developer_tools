# How to Build the DEV Toolz Pro Android APK

This project uses **Trusted Web Activity (TWA)** — your website wrapped as a real native Android app.
It installs from a file, opens fullscreen with no browser bar, and has your icon on the home screen.

---

## Prerequisites (one-time setup)

1. **Download Android Studio** (free): https://developer.android.com/studio
2. Install it, open it, let it download the Android SDK automatically.
3. Make sure you have **Java 8+** installed (Android Studio includes it).

---

## Step 1 — Deploy your website first

The TWA needs your site on a real HTTPS URL. Deploy your Replit app:
- Click **Deploy** in Replit → you'll get a URL like `https://dev-toolz-pro.replit.app`
- Copy that URL — you'll need it in Step 2.

---

## Step 2 — Update your app URL (2 places)

Open these two files and replace `YOUR-APP.replit.app` with your real deployed domain:

**File 1:** `app/src/main/res/values/strings.xml`
```xml
<string name="app_url">https://dev-toolz-pro.replit.app</string>
```

**File 2:** `app/src/main/AndroidManifest.xml` — find this block:
```xml
<data
    android:scheme="https"
    android:host="YOUR-APP.replit.app" />
```
Change to:
```xml
<data
    android:scheme="https"
    android:host="dev-toolz-pro.replit.app" />
```

---

## Step 3 — Open in Android Studio

1. Open Android Studio
2. Click **Open** → select the `twa-android` folder
3. Wait for Gradle sync to finish (first time downloads dependencies, ~2 min)

---

## Step 4 — Build the APK

1. In Android Studio menu: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
2. Wait ~1-2 minutes
3. Click **locate** in the notification that appears at bottom-right
4. Your APK is at: `app/build/outputs/apk/debug/app-debug.apk`

---

## Step 5 — Get your SHA-256 fingerprint

After building, run this in your terminal (replace the path with your actual APK path):

**Mac/Linux:**
```bash
keytool -printcert -jarfile app/build/outputs/apk/debug/app-debug.apk
```

**Windows:**
```cmd
keytool -printcert -jarfile app\build\outputs\apk\debug\app-debug.apk
```

Copy the **SHA-256** fingerprint — it looks like:
`AB:12:CD:34:EF:56:...` (32 pairs of hex digits)

---

## Step 6 — Add assetlinks.json to your website

This file proves you own the app. In your Replit project, create/update:

**File:** `.well-known/assetlinks.json`
```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.devtoolzpro.app",
    "sha256_cert_fingerprints": ["AB:12:CD:34:EF:56:...paste-your-fingerprint-here..."]
  }
}]
```

Deploy again after adding this file.

---

## Step 7 — Verify it works

Visit this URL in your browser (replace with your domain):
```
https://dev-toolz-pro.replit.app/.well-known/assetlinks.json
```
You should see your JSON. Then test with Google's tool:
https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://dev-toolz-pro.replit.app&relation=delegate_permission/common.handle_all_urls

---

## Step 8 — Install the APK on your phone

1. Transfer `app-debug.apk` to your Android phone (email it to yourself, Google Drive, USB, etc.)
2. On your phone: **Settings → Security → Install unknown apps** → allow your file manager
3. Open the APK file → tap **Install**
4. Done! DEV Toolz Pro appears on your home screen as a real app.

---

## What users will see

- Your app icon on the home screen
- Fullscreen experience — NO browser address bar
- Splash screen on launch
- Works exactly like a native app

---

## Optional: Build a signed release APK (for sharing widely)

For a release APK (smaller, faster, no "debug" watermark):
1. **Build → Generate Signed Bundle / APK**
2. Create a new keystore (save the password somewhere safe!)
3. Build release APK
4. Update `.well-known/assetlinks.json` with the **release** SHA-256 fingerprint

---

## Troubleshooting

| Problem | Fix |
|---|---|
| App opens in browser tab instead of fullscreen | assetlinks.json is missing or has wrong fingerprint |
| "App not installed" error | Enable "Install unknown apps" in phone Settings |
| Gradle sync fails | File → Invalidate Caches → Restart |
| SHA-256 command not found | Install Java JDK from https://adoptium.net |
