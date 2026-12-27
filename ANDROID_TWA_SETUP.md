# Disfilm Android (Trusted Web Activity)

This is an additive Android packaging layer for the existing live PWA at https://disfilm.github.io/. It does not replace or modify the website's existing Pages workflow or application code. The Android project uses Android Browser Helper 2.8.0.

## Source base used

The Android layer was prepared against this exact source chain, in order:

1. `df27.zip`
2. `df27-to-df28-patch.zip`
3. `df28-score-fixes-patch.zip`
4. `df28-score-layout-followup-patch.zip`
5. `disfilm-pwa-data-saver-patch.zip`
6. `disfilm-pwa-data-saver-patch-logo-D.zip`

The Android files in this patch are separate from that six-package web/PWA chain. No other DF28 follow-up archives are included.

## Add files to the repository

Copy the contents of this patch into the root of `disfilm/disfilm.github.io`, preserving the paths. Keep `.github/workflows/static.yml` unchanged. The added Android workflow is `.github/workflows/android-twa.yml` and runs independently.

## Create a release signing key

Create one long-lived Android release keystore on a trusted computer. Keep the keystore and passwords private and backed up. Do not commit the keystore to GitHub and do not send its passwords in chat.

Example command (run locally, not in the repository):

```bash
keytool -genkeypair -v \
  -keystore disfilm-release.keystore \
  -storetype PKCS12 \
  -alias disfilm \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -dname "CN=Disfilm, OU=Android, O=Disfilm, L=Istanbul, ST=Istanbul, C=TR"
```

Convert the keystore to one-line Base64 locally:

```bash
base64 -w 0 disfilm-release.keystore
```

Add these four repository Actions secrets under Settings → Secrets and variables → Actions:

- `ANDROID_KEYSTORE_BASE64` — Base64 output of the keystore
- `ANDROID_KEYSTORE_PASSWORD` — keystore password
- `ANDROID_KEY_ALIAS` — `disfilm` (if you used the command above)
- `ANDROID_KEY_PASSWORD` — key password

Never paste the Base64 value or passwords into a public issue, commit, or chat.

## Build the APK

Open Actions → Build Disfilm Android TWA → Run workflow. When it succeeds, open the run's Artifacts section and download `disfilm-android-apk`.

The workflow prints the release certificate SHA-256 fingerprint. It is not a secret; it is required for Digital Asset Links.

## Enable verified full-screen TWA

After the first successful signed build:

1. Copy `android-twa/ASSETLINKS_TEMPLATE.json` to the repository root as `.well-known/assetlinks.json`.
2. Replace `REPLACE_WITH_RELEASE_CERTIFICATE_SHA256_FINGERPRINT` with the SHA-256 fingerprint printed in the workflow (keep the colon-separated format).
3. Commit and push `.well-known/assetlinks.json` and `_config.yml` so GitHub Pages serves the dot-directory.
4. Verify that `https://disfilm.github.io/.well-known/assetlinks.json` returns the JSON directly.

Until the association file is deployed and valid, Android may show the browser's Custom Tab UI instead of a fully verified, toolbar-free TWA. The app still opens the live PWA.

## Important

- Application ID: `com.disfilm.app`
- Start URL: `https://disfilm.github.io/`
- Minimum Android version: Android 6.0 (API 23); this includes Android 9.
- The app is a web wrapper; it does not bundle the website or make offline mode work independently.
- Keep the same keystore for every future update. Losing it can prevent updating the installed app through the same application ID.
- The existing `.github/workflows/static.yml` is not changed.
