# Mobile CI/CD (EAS Update + Google Play)

Two GitHub Actions workflows keep the Android app up to date:

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `.github/workflows/mobile-update.yml` | Push to `main` (or manual) | Runs checks, then publishes an OTA JS/assets update to `preview` and `production` channels. |
| `.github/workflows/mobile-playstore.yml` | Push a `v*` tag (e.g. `v1.0.1`) or manual | Runs checks, builds a production `.aab`, and submits it to Google Play via EAS Submit. |

OTA updates reach existing installs without a Play Store release. Native changes (new native packages, permissions, app config changes) need the Play Store workflow.

## One-time Expo setup

```bash
cd pellijodi-mobile
npx eas-cli@latest login
npx eas-cli@latest init               # creates/links the Expo project
npx eas-cli@latest update:configure   # adds updates.url to app.json
```

Add an Expo access token (https://expo.dev/settings/access-tokens) to GitHub as `EXPO_TOKEN`:

https://github.com/benerje/pelli_jodi_mobile/settings/secrets/actions

`eas.json` uses `appVersionSource: "remote"`, so EAS increments `android.versionCode` on each production build automatically.

## One-time Google Play setup

1. Create a Google Play Developer account and create the app in Play Console with package `com.pellijodi.app`.
2. Complete the store listing, content rating, data safety, privacy policy, and testing requirements.
3. Create a Google Service Account key with Play Console release permissions (see https://expo.fyi/creating-google-service-account).
4. Attach the key to the app in EAS:

   ```bash
   npx eas-cli@latest credentials --platform android
   ```

   Choose `production` → `Google Service Account` → `Set up a Google Service Account Key for Play Store Submissions`.

5. Create the Android keystore when prompted during the first build, or let EAS generate it.

## Releasing to Play Store

Bump `expo.version` in `app.json` for a new user-facing release (also gives OTA updates a new runtime version), then tag and push:

```bash
git tag v1.0.1
git push origin v1.0.1
```

The workflow runs `eas build --platform android --profile production --auto-submit`, producing an `.aab` and submitting it using the `production` submit profile.

### Submit track

`eas.json` currently submits to `alpha` (closed testing) as a `draft`, so you can review and promote the release in Play Console. To make the workflow release directly to production once your app has production access, change:

```json
"submit": {
  "production": {
    "android": {
      "track": "production",
      "releaseStatus": "completed"
    }
  }
}
```

## How updates roll out to users

- **JS/asset change pushed to `main`** → OTA update published; the installed Play Store app downloads it on open and applies it on the next launch (force-close and reopen).
- **Native change** → push a new `v*` tag → new AAB submitted to Play Store → users update through Play Store.
- Preview builds listen on the `preview` channel; production/Play Store builds listen on the `production` channel.
- The current Expo Go dev session does **not** receive OTA updates; only installed EAS builds do.
