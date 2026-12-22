# Opening vedantayojana.org links in the app

## 1. "Open in the app" button (website only)

Chapter pages show an "Open in the Vedanta Yojana app" button on phones
(`components/library/OpenInAppButton.tsx`, helpers in `lib/open-in-app.ts`).
It uses the app's own scheme, `vedantayojana://library/<book>/<chapter>`,
which Expo Router maps to the same chapter screen. If the page is still
showing 1.5 s after the tap, the app did not open, and the store link appears
(App Store on iPhone, GitHub releases on Android). Works with every installed
app version; no app update needed.

## 2. Universal Links (iOS) and App Links (Android)

With these, tapping an `https://vedantayojana.org/library/…` link opens the
app directly when it is installed.

- Android: `public/.well-known/assetlinks.json` names the package
  `com.slnwriteups.vedantayojana` and the production signing certificate
  (SHA-256 `6F:1A:65:65:…:CB:AB:85:97`, read from the android-v18 APK and
  matching `docs/APK-VERIFICATION.md`). If the app is also on Google Play
  with Play App Signing, add the Play app-signing certificate's SHA-256 from
  the Play Console to the same list.
- iOS: `public/.well-known/apple-app-site-association` (no file extension):

  ```json
  {
    "applinks": {
      "details": [
        {
          "appIDs": ["<TEAM_ID>.com.slnwriteups.vedantayojana"],
          "components": [
            { "/": "/library/*" },
            { "/": "/divya-desams/*" },
            { "/": "/whats-new*" }
          ]
        }
      ]
    }
  }
  ```

  `<TEAM_ID>` is the Apple Developer Team ID (Apple Developer account,
  Membership details).
- App: `mobile/app.json` declares `ios.associatedDomains`
  (`applinks:vedantayojana.org`) and an Android `intentFilters` entry with
  `autoVerify` for `/library`, `/divya-desams` and `/whats-new`. These are
  native settings: they reach phones only with a new app build (App Store
  review on iPhone, a new APK on Android). An OTA update cannot carry them.

Limits: Instagram's in-app browser usually does not hand links to other apps,
so Instagram readers still see the web page; the button in part 1 covers that.
