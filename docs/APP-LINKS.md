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

## In the app: keeping the destination

- `mobile/services/appLinks.ts` maps a link to its in-app route
  (`/library/<book>/<chapter>`, `/divya-desams/<slug>`, `/whats-new`). It drops
  the website's trailing slash and the `#` fragment, and keeps the query.
- A link that arrives while the welcome or first-launch setup screen is
  showing used to be lost: no navigator is mounted yet, and expo-router
  ignores the link event (`fork/useLinking.native.js`). `createAppLinkHolder`
  (`mobile/services/appLinks.ts`) now holds that link; `useHeldAppLink` and
  `AppLinkReplay` in `mobile/app/_layout.tsx` feed it link events and open it
  once, when the navigation container is ready. The link that cold-started
  the app is held too, and opened only if expo-router has not already
  restored that screen.
- `mobile/app/+not-found.tsx` sends a path the app has no screen for to its
  section (`/library`, `/divya-desams`, `/whats-new`) or Home, instead of
  expo-router's "Unmatched Route" page.
- Tests: `mobile/tests/app-links.test.ts`.

These are JavaScript changes, and the native settings above already
shipped (Android versionCode 20, iOS build 33), so an OTA update could
carry them. **Pending before any release:** check that the update's runtime
matches the shipped builds (iOS `runtimeVersion` 1.3.0; Android policy
`appVersion`, 1.3.0), and run the device checks below. No native dependency
has changed since the release commit (3cd0904a).

## Checks on a device (pending)


1. Android: `adb shell pm get-app-links com.slnwriteups.vedantayojana`
   should show `vedantayojana.org: verified`. If it does not, run
   `adb shell pm verify-app-links --re-verify com.slnwriteups.vedantayojana`.
2. Android: `adb shell am start -a android.intent.action.VIEW -d "https://vedantayojana.org/library/srimad-bhagavad-gita/"`
   should open the book in the app.
3. iPhone: paste a chapter link into Notes and tap it. Safari's address bar
   never opens the app, by Apple's design. Settings > Developer >
   Universal Links > Diagnostics shows whether the link matches.
4. On both: tap a link with the app closed (cold start), then again while
   the welcome screen is showing. Both should land on the chapter.
5. With the app not installed: the same link opens the website page.

`www.vedantayojana.org` redirects to the apex domain at the host, so a
`www` link opens the website rather than the app.
