# Opening vedantayojana.org links in the app

## Universal Links (iOS) and App Links (Android)

With these, tapping an `https://vedantayojana.org/library/…` link opens the
app directly when it is installed.

- Android: `public/.well-known/assetlinks.json` names the package
  `com.slnwriteups.vedantayojana` and the production signing certificate
  (SHA-256 `6F:1A:65:65:…:CB:AB:85:97`, read from the android-v18 APK and
  matching `docs/APK-VERIFICATION.md`). If the app is also on Google Play
  with Play App Signing, add the Play app-signing certificate's SHA-256 from
  the Play Console to the same list.
- iOS: `public/.well-known/apple-app-site-association` (no file extension), Team ID `LT35SU8J8M`:

  ```json
  {
    "applinks": {
      "details": [
        {
          "appIDs": ["LT35SU8J8M.com.slnwriteups.vedantayojana"],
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

  The Team ID is on the Apple Developer account, Membership details.
- App: `mobile/app.json` declares `ios.associatedDomains`
  (`applinks:vedantayojana.org`) and an Android `intentFilters` entry with
  `autoVerify` for `/library`, `/divya-desams` and `/whats-new`. These are
  native settings: they reach phones only with a new app build (App Store
  review on iPhone, a new APK on Android). An OTA update cannot carry them.

Owner direction, 22 December 2026: links must open the app automatically when
it is installed, with no extra "open in the app" button or prompt.

Limit: Instagram's in-app browser usually does not hand links to other apps,
so Instagram readers may still see the web page there.
